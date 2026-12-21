/**
 * 《佛罗伦萨手记》纯逻辑校验（node tests/verify.mjs）
 * 覆盖：内容数据（含地点/词条/出处/人物/年表）、倾向解读、32 组复盘判定、
 *      成就徽章、后日谈与回信海报、存储 v4 与 v1/v2/v3 迁移、进度守卫、
 *      埋点、海报绘制、样式基线扫描。
 * 不依赖 uni 运行时：此处提供最小 uni storage 替身。
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const store = {}
globalThis.uni = {
  getStorageSync: (k) => (k in store ? store[k] : ''),
  setStorageSync: (k, v) => { store[k] = JSON.parse(JSON.stringify(v)) },
  removeStorageSync: (k) => { delete store[k] }
}

const storage = await import('../services/storage.js')
const { evaluateDoor, analyze } = await import('../services/review-engine.js')
const { buildAchievement } = await import('../services/achievement.js')
const { evaluateBadgeWall, BADGES } = await import('../data/achievements.js')
const { DOORS, getDoorsSorted, getDoorById, getDoorOption } = await import('../data/doors.js')
const { ENCOUNTERS, ENCOUNTER_FIELD, getEncountersSorted, getEncounter } = await import('../data/encounters.js')
const { PROLOGUE_TOOLS, TRAIT_READINGS, DIMENSIONS, getReading, getToolByTrait, getDimensions } = await import('../data/tendencies.js')
const progress = await import('../services/progress.js')
const analytics = await import('../services/analytics.js')
const { drawPoster } = await import('../services/poster.js')
const { PLACES, getPlacesSorted, getPlaceById } = await import('../data/places.js')
const { GLOSSARY, GLOSSARY_CATEGORIES, getTermById } = await import('../data/glossary.js')
const { SOURCES, getSourceById } = await import('../data/sources.js')
const { FIGURES, getFigureById } = await import('../data/figures.js')
const { CHRONOLOGY, getChronologySorted } = await import('../data/chronology.js')
const { buildEpilogue } = await import('../services/epilogue.js')
const { drawEpiloguePoster } = await import('../services/epilogue-poster.js')

let checks = 0
function ok(cond, label) {
  assert.ok(cond, label)
  checks++
}
function eq(actual, expected, label) {
  assert.equal(actual, expected, label)
  checks++
}

/* ---------- 1. 内容数据 ---------- */
eq(DOORS.length, 4, 'doors count')
eq(getDoorsSorted().map((d) => d.id).join(''), 'ABCD', 'doors order')
for (const d of DOORS) {
  ok(d.era && d.era.year && d.era.place && d.era.tag, d.id + ' era')
  ok(d.archive && d.archive.headline && d.archive.text && d.archive.facts.length >= 3 && d.archive.source, d.id + ' archive')
  ok(d.archive.figNo, d.id + ' archive figNo')
  eq(d.options.length, 2, d.id + ' options')
  ok(d.sealChar && d.figNo && d.image, d.id + ' seal/fig/image')
  ok(d.hotspot && d.hotspot.x > 0 && d.hotspot.x < 1 && d.hotspot.y > 0 && d.hotspot.y < 1, d.id + ' hotspot')
  ok(getDoorOption(d, d.options[0].value).short, d.id + ' option short')
}

eq(ENCOUNTERS.length, 3, 'encounters count')
eq(getEncountersSorted().map((e) => e.id).join(','), 'authority,taboo,aesthetic', 'encounter order')
for (const enc of ENCOUNTERS) {
  ok(enc.title && enc.place && enc.lead && enc.quote && enc.body && enc.prompt, enc.id + ' story fields')
  ok(enc.sealChar && enc.sealTitle && enc.numeral, enc.id + ' seal fields')
  eq(enc.options.length, 4, enc.id + ' options')
  ok(enc.options.every((o) => o.value && o.action && o.hint && o.outcome), enc.id + ' option fields')
  eq(ENCOUNTER_FIELD[enc.id], enc.field, enc.id + ' field mapping')
  ok(getEncounter(enc.id), enc.id + ' getEncounter')
  ok(getReading(enc.options[0].value), enc.id + ' reading for ' + enc.options[0].value)
  const unlockedFor = DOORS.filter((d) => progress.DOOR_REQUIRED_ENCOUNTER[d.id] === enc.id).length
  ok(unlockedFor >= 1, enc.id + ' unlocks at least one door')
}

/* ---------- 1b. 扩展内容数据 ---------- */
eq(PLACES.length, 6, 'places count')
eq(getPlacesSorted().length, 6, 'places sorted')
for (const place of PLACES) {
  ok(place.id && place.name && place.sealChar && place.brief && place.history, 'place ' + place.id)
  ok(place.quote && place.quote.text && place.quote.by, 'place quote ' + place.id)
  ok(
    place.hotspot && place.hotspot.x > 0 && place.hotspot.x < 1 && place.hotspot.y > 0 && place.hotspot.y < 1,
    'place hotspot ' + place.id
  )
  if (place.relatedDoorId) ok(getDoorById(place.relatedDoorId), 'place door ref ' + place.id)
  if (place.relatedEncounterId) ok(getEncounter(place.relatedEncounterId), 'place encounter ref ' + place.id)
  eq(getPlaceById(place.id), place, 'place lookup ' + place.id)
}

ok(GLOSSARY.length >= 18, 'glossary count >= 18')
ok(GLOSSARY_CATEGORIES.length >= 4, 'glossary categories')
const termIds = new Set()
for (const term of GLOSSARY) {
  ok(!termIds.has(term.id), 'unique term id ' + term.id)
  termIds.add(term.id)
  ok(term.term && term.en && term.summary && term.body, 'term fields ' + term.id)
  ok(GLOSSARY_CATEGORIES.includes(term.category), 'term category ' + term.id)
  ok(term.relatedDoors.every((id) => !!getDoorById(id)), 'term door refs ' + term.id)
  eq(getTermById(term.id), term, 'term lookup ' + term.id)
}

ok(SOURCES.length >= 6, 'sources count')
for (const item of SOURCES) {
  ok(item.id && item.title && item.text && item.source && item.era, 'source fields ' + item.id)
  if (item.relatedDoorId) ok(getDoorById(item.relatedDoorId), 'source door ref ' + item.id)
  eq(getSourceById(item.id), item, 'source lookup ' + item.id)
}

eq(FIGURES.length, 8, 'figures count')
for (const figure of FIGURES) {
  ok(
    figure.id && figure.name && figure.years && figure.role && figure.sealChar && figure.oneLine && figure.bio,
    'figure fields ' + figure.id
  )
  ok(figure.quote && figure.quote.text && figure.quote.by, 'figure quote ' + figure.id)
  ok(figure.relatedDoors.length > 0 && figure.relatedDoors.every((id) => !!getDoorById(id)), 'figure door refs ' + figure.id)
  eq(getFigureById(figure.id), figure, 'figure lookup ' + figure.id)
}

ok(CHRONOLOGY.length >= 12, 'chronology count >= 12')
const chronoSorted = getChronologySorted()
for (let i = 1; i < chronoSorted.length; i++) {
  ok(chronoSorted[i].year >= chronoSorted[i - 1].year, 'chronology sorted ' + i)
}
for (const event of CHRONOLOGY) {
  ok(event.id && event.year && event.title && event.place && event.summary, 'chronology fields ' + event.id)
  if (event.doorId) ok(getDoorById(event.doorId), 'chronology door ref ' + event.id)
}

/* ---------- 2. 倾向与解读 ---------- */
eq(PROLOGUE_TOOLS.length, 4, 'prologue tools')
for (const tool of PROLOGUE_TOOLS) {
  ok(tool.tool && tool.trait && tool.sealChar && tool.hint && tool.reading, 'tool ' + tool.id)
  eq(getToolByTrait(tool.trait).id, tool.id, 'tool by trait ' + tool.trait)
  ok(TRAIT_READINGS[tool.trait], 'reading for ' + tool.trait)
}
eq(Object.keys(TRAIT_READINGS).length, 16, '16 trait readings')

const dims = getDimensions({ apprenticeType: '画布', authorityTendency: '协商者', tabooTendency: '', aestheticTendency: '写实派' })
eq(dims.length, 4, 'dimensions count')
eq(DIMENSIONS.map((d) => d.key).join(','), 'apprenticeType,authorityTendency,tabooTendency,aestheticTendency', 'dimension keys')
eq(dims[1].value, '协商者', 'dimension value')
eq(dims[2].value, '', 'dimension empty value')

/* ---------- 3. 复盘判定（4 门 × 8 组合 = 32 组） ---------- */
let matrix = 0
const aExpected = { 顺从者: '撤回', 协商者: '撤回', 反抗者: '辩护', 自由者: '撤回' }
for (const [tendency, expected] of Object.entries(aExpected)) {
  for (const choice of ['辩护', '撤回']) {
    const card = evaluateDoor('A', { authorityTendency: tendency }, choice)
    eq(card.consistent, choice === expected, `A ${tendency} ${choice}`)
    ok(card.comment.length > 0 && card.decisionLabel !== choice && card.archive, `A card ${tendency} ${choice}`)
    matrix++
  }
}
const bExpected = { 顺从者: '签署', 协商者: '签署', 反抗者: '拒绝', 自由者: '拒绝' }
for (const [tendency, expected] of Object.entries(bExpected)) {
  for (const choice of ['签署', '拒绝']) {
    const card = evaluateDoor('B', { authorityTendency: tendency }, choice)
    eq(card.consistent, choice === expected, `B ${tendency} ${choice}`)
    matrix++
  }
}
const cExpected = { 销毁者: '思想', 守密者: '科学', 传播者: '思想', 公开者: '思想' }
for (const [tendency, expected] of Object.entries(cExpected)) {
  for (const choice of ['科学', '思想']) {
    const card = evaluateDoor('C', { tabooTendency: tendency }, choice)
    eq(card.consistent, choice === expected, `C ${tendency} ${choice}`)
    if (tendency === '销毁者' && choice === '思想') {
      eq(card.type, 'special', 'C special type')
      eq(card.status, '克制的守护', 'C special status')
    }
    matrix++
  }
}
const dExpected = { 古典派: '神性', 写实派: '人性', 叙事派: '神性', 自由派: '人性' }
for (const [tendency, expected] of Object.entries(dExpected)) {
  for (const choice of ['神性', '人性']) {
    const card = evaluateDoor('D', { aestheticTendency: tendency }, choice)
    eq(card.consistent, choice === expected, `D ${tendency} ${choice}`)
    matrix++
  }
}
eq(matrix, 32, '32 rule combinations')

const noTendency = evaluateDoor('A', {}, '撤回')
eq(noTendency.consistent, false, 'missing tendency fallback')
ok(noTendency.comment.length > 0, 'fallback comment')

const report = analyze(
  { apprenticeType: '画布', authorityTendency: '协商者', tabooTendency: '守密者', aestheticTendency: '写实派' },
  { D: '人性', A: '撤回', C: '科学', B: '拒绝' }
)
eq(report.cards.map((c) => c.doorId).join(''), 'ABCD', 'analyze ordering')
eq(report.stats.explored, 4, 'stats explored')
eq(report.stats.consistent, 3, 'stats consistent')
eq(report.stats.shifted, 1, 'stats shifted')
eq(report.stats.special, 0, 'stats special')

const specialReport = analyze({ tabooTendency: '销毁者' }, { C: '思想' })
eq(specialReport.stats.special, 1, 'stats special from analyze')
eq(specialReport.cards[0].type, 'special', 'special card type')

/* ---------- 4. 成就与徽章墙 ---------- */
const fullTendency = { apprenticeType: '画布', authorityTendency: '反抗者', tabooTendency: '公开者', aestheticTendency: '写实派' }
const fullDoors = { A: { choice: '辩护' }, B: { choice: '拒绝' }, C: { choice: '思想' }, D: { choice: '人性' } }
const fullReport = analyze(fullTendency, fullDoors)
const ach = buildAchievement(fullTendency, fullDoors, fullReport)
eq(ach.title, '文艺复兴·画布学徒 · 完整的旅人', 'achievement title')
eq(ach.complete, true, 'achievement complete')
for (const id of ['truth', 'sober', 'humanist', 'traveler']) {
  ok(ach.badges.some((b) => b.id === id), 'badge ' + id)
  ok(ach.badges.find((b) => b.id === id).sealChar, 'badge seal ' + id)
}
ok(ach.badges.some((b) => b.id === 'unshaken'), 'unshaken badge (all consistent)')

const wall = evaluateBadgeWall(fullDoors, fullReport.stats)
eq(wall.length, 5, 'badge wall length')
eq(BADGES.length, 5, 'BADGES length')
ok(wall.every((b) => b.earned && b.sealChar), 'all badges earned')
const emptyWall = evaluateBadgeWall({}, analyze({}, {}).stats)
ok(emptyWall.every((b) => !b.earned), 'empty wall none earned')

/* ---------- 4b. 后日谈与回信海报 ---------- */
const epFull = buildEpilogue(
  { tendency: fullTendency, doors: fullDoors, summaryCreatedAt: 1 },
  fullReport,
  ach
)
ok(epFull.title.includes('画布') && epFull.title.includes('学徒'), 'epilogue title mentions apprentice')
ok(epFull.salutation && epFull.signoff && epFull.sealChar, 'epilogue fields')
eq(epFull.paragraphs.length, 4, 'epilogue paragraphs count')
ok(epFull.paragraphs.join('').includes('画布'), 'epilogue mentions apprentice type')
ok(epFull.paragraphs.join('').includes('审判天平'), 'epilogue mentions decided door')
ok(epFull.paragraphs.join('').includes('求真的火种'), 'epilogue mentions badge')
const emptyEp = buildEpilogue(
  storage.createDefaultState(),
  analyze({}, {}),
  buildAchievement({}, {}, analyze({}, {}))
)
eq(emptyEp.paragraphs.length, 4, 'empty epilogue paragraphs')
ok(emptyEp.paragraphs.join('').includes('还没有'), 'empty epilogue is gentle')

/* ---------- 5. 存储 v4 与迁移 ---------- */
const fresh = storage.createDefaultState()
eq(fresh.version, 4, 'default version')
eq(fresh.stage, 'idle', 'default stage')
eq(fresh.onboardedAt, null, 'default onboardedAt')
eq(Object.keys(fresh.encounters).join(','), 'authority,taboo,aesthetic', 'default encounters')
eq(storage.countDecidedDoors(fresh), 0, 'default decided count')
ok(fresh.places && typeof fresh.places === 'object', 'default places')
ok(fresh.notes && typeof fresh.notes === 'object', 'default notes')
ok(fresh.readTerms && typeof fresh.readTerms === 'object', 'default readTerms')
eq(fresh.quoteNoteId, null, 'default quoteNoteId')
eq(fresh.epilogueSeenAt, null, 'default epilogueSeenAt')
eq(storage.doorChoice('撤回'), '撤回', 'doorChoice string')
eq(storage.doorChoice({ choice: '辩护' }), '辩护', 'doorChoice object')
eq(storage.doorChoice(null), '', 'doorChoice empty')
eq(storage.normalizeState(null).stage, 'idle', 'normalizeState null')

// v1: user_tendency + doors_data → v4
store.user_tendency = {
  apprenticeType: '雕塑',
  authorityTendency: '顺从者',
  tabooTendency: '守密者',
  aestheticTendency: '古典派'
}
store.doors_data = { A: '撤回', C: '科学' }
const migratedV1 = storage.loadState()
eq(migratedV1.version, 4, 'v1 → v4 version')
eq(migratedV1.tendency.apprenticeType, '雕塑', 'v1 tendency kept')
eq(migratedV1.doors.A.choice, '撤回', 'v1 door A kept')
eq(migratedV1.doors.C.choice, '科学', 'v1 door C kept')
eq(migratedV1.encounters.authority.done, true, 'v1 encounters inferred (authority)')
eq(migratedV1.encounters.authority.choice, '顺从者', 'v1 encounter choice (authority)')
eq(migratedV1.encounters.taboo.done, true, 'v1 encounter inferred (taboo)')
eq(migratedV1.encounters.aesthetic.done, true, 'v1 encounter inferred (aesthetic)')
ok(migratedV1.onboardedAt, 'v1 onboardedAt inferred')
eq(migratedV1.stage, 'city', 'v1 stage')
ok(migratedV1.places && migratedV1.notes && migratedV1.readTerms, 'v1 new fields default')
eq(store.journey_state.version, 4, 'v1 rewritten as v4')

// v2: journey_state version 2（含 draft 与 workshop 阶段）→ v4
for (const key of Object.keys(store)) delete store[key]
store.journey_state = {
  version: 2,
  journeyId: 'j_legacy',
  startedAt: 1000,
  updatedAt: 2000,
  stage: 'workshop',
  tendency: { apprenticeType: '画布', authorityTendency: '协商者', tabooTendency: '', aestheticTendency: '写实派' },
  draft: { currentDoor: 'B' },
  doors: { A: { choice: '撤回', decidedAt: 1500, revision: 1 } },
  events: [{ name: 'page_view', ts: 1200, payload: {} }]
}
const migratedV2 = storage.loadState()
eq(migratedV2.version, 4, 'v2 → v4 version')
eq(migratedV2.stage, 'city', 'v2 stage mapped')
eq(migratedV2.journeyId, 'j_legacy', 'v2 journeyId kept')
eq(migratedV2.onboardedAt, 1000, 'v2 onboardedAt inferred')
eq(migratedV2.encounters.authority.done, true, 'v2 authority done')
eq(migratedV2.encounters.authority.choice, '协商者', 'v2 authority choice')
eq(migratedV2.encounters.aesthetic.done, true, 'v2 aesthetic done')
eq(migratedV2.encounters.taboo.done, false, 'v2 taboo not done')
eq(migratedV2.doors.A.choice, '撤回', 'v2 door A kept')
eq(migratedV2.draft, undefined, 'v2 draft dropped')
eq(Object.keys(migratedV2).includes('draft'), false, 'v2 draft key absent')
eq(migratedV2.events.length, 1, 'v2 events kept')
eq(store.journey_state.version, 4, 'v2 rewritten as v4')

// updateState / saveState
const updated = storage.updateState((s) => {
  s.encounters.taboo = { done: true, choice: '传播者', at: 3000 }
  s.doors.B = { choice: '拒绝', decidedAt: 2500, revision: 1 }
})
eq(storage.countDecidedDoors(updated), 2, 'updateState decided count')
eq(updated.encounters.taboo.choice, '传播者', 'updateState encounter choice saved')
ok(updated.updatedAt >= 2000, 'updatedAt refreshed')

// v3: journey_state version 3（无 places/notes/readTerms）→ v4
for (const key of Object.keys(store)) delete store[key]
store.journey_state = {
  version: 3,
  journeyId: 'j_v3',
  startedAt: 1000,
  updatedAt: 2000,
  onboardedAt: 1000,
  stage: 'city',
  tendency: { apprenticeType: '画布', authorityTendency: '协商者', tabooTendency: '', aestheticTendency: '写实派' },
  encounters: {
    authority: { done: true, choice: '协商者', at: 1000 },
    taboo: { done: false, choice: '', at: null },
    aesthetic: { done: false, choice: '', at: null }
  },
  doors: { A: { choice: '撤回', decidedAt: 1500, revision: 1 } },
  openedArchive: { A: true },
  reviewSeenAt: null,
  summaryCreatedAt: null,
  events: []
}
const migratedV3 = storage.loadState()
eq(migratedV3.version, 4, 'v3 → v4 version')
eq(migratedV3.doors.A.choice, '撤回', 'v3 door A kept')
eq(migratedV3.openedArchive.A, true, 'v3 openedArchive kept')
eq(Object.keys(migratedV3.places).length, 0, 'v3 places default empty')
eq(Object.keys(migratedV3.notes).length, 0, 'v3 notes default empty')
eq(Object.keys(migratedV3.readTerms).length, 0, 'v3 readTerms default empty')
eq(migratedV3.quoteNoteId, null, 'v3 quoteNoteId default null')
eq(migratedV3.epilogueSeenAt, null, 'v3 epilogueSeenAt default null')
eq(store.journey_state.version, 4, 'v3 rewritten as v4')

// v4 normalize：places / notes / readTerms / quoteNoteId 清洗
const normalizedV4 = storage.normalizeState({
  version: 4,
  journeyId: 'j_v4',
  startedAt: 1,
  updatedAt: 2,
  onboardedAt: 1,
  stage: 'city',
  tendency: {},
  places: { workshop: { visitedAt: 10 }, broken: null },
  notes: {
    n1: { id: 'n1', targetType: 'door', targetId: 'A', text: '  落印之后  ', createdAt: 5, updatedAt: 6 },
    n2: { id: 'n2', targetType: 'encounter', targetId: 'taboo', text: '   ' },
    n3: { id: 'n3', targetType: 'door', targetId: '', text: '无目标' }
  },
  readTerms: { humanism: 12, empty: 0 },
  quoteNoteId: 'n1',
  epilogueSeenAt: 20
})
eq(Object.keys(normalizedV4.places).join(','), 'workshop', 'v4 normalize places')
eq(normalizedV4.notes.n1.text, '落印之后', 'v4 normalize trims note text')
eq(Object.keys(normalizedV4.notes).length, 1, 'v4 normalize drops invalid notes')
eq(Object.keys(normalizedV4.readTerms).join(','), 'humanism', 'v4 normalize readTerms')
eq(normalizedV4.quoteNoteId, 'n1', 'v4 normalize quoteNoteId valid')
eq(normalizedV4.epilogueSeenAt, 20, 'v4 normalize epilogueSeenAt')
eq(storage.cleanNoteText('a'.repeat(200)).length, storage.NOTE_MAX_LEN, 'note text capped at max length')
const dangling = storage.normalizeState({
  notes: { n1: { id: 'n1', targetType: 'door', targetId: 'A', text: 'x' } },
  quoteNoteId: 'missing'
})
eq(dangling.quoteNoteId, null, 'dangling quoteNoteId cleared')

/* ---------- 6. 进度守卫 ---------- */
const s = storage.createDefaultState()
s.onboardedAt = 1000
eq(progress.countDoneEncounters(s), 0, 'guards: no encounters done')
eq(progress.isDoorUnlocked(s, 'A'), false, 'guards: A locked')
eq(progress.unlockedDoors(s).length, 0, 'guards: no doors unlocked')
eq(progress.canEnterReview(s), false, 'guards: review locked')
eq(progress.missingForReview(s), 2, 'guards: missing 2')
eq(progress.canEnterSummary(s), false, 'guards: summary locked')
eq(progress.resumeTarget(s), '/pages/city/city', 'guards: resume city')

s.encounters.authority = { done: true, choice: '协商者', at: 1 }
eq(progress.countDoneEncounters(s), 1, 'guards: 1 encounter done')
eq(progress.isDoorUnlocked(s, 'A'), true, 'guards: A unlocked')
eq(progress.isDoorUnlocked(s, 'B'), true, 'guards: B unlocked')
eq(progress.isDoorUnlocked(s, 'C'), false, 'guards: C locked')
eq(progress.isDoorUnlocked(s, 'D'), false, 'guards: D locked')
eq(progress.unlockedDoors(s).map((d) => d.id).join(','), 'A,B', 'guards: unlocked doors A,B')

s.doors.A = { choice: '撤回', decidedAt: 1, revision: 1 }
eq(progress.isDoorDecided(s, 'A'), true, 'guards: A decided')
eq(progress.canEnterReview(s), false, 'guards: review needs 2')
eq(progress.missingForReview(s), 1, 'guards: missing 1')

s.doors.B = { choice: '拒绝', decidedAt: 2, revision: 1 }
eq(progress.canEnterReview(s), true, 'guards: review unlocked')
eq(progress.missingForReview(s), 0, 'guards: missing 0')
eq(progress.canEnterSummary(s), false, 'guards: summary needs reviewSeenAt')
eq(progress.resumeTarget(s), '/pages/review/review', 'guards: resume review')

s.reviewSeenAt = 5
eq(progress.canEnterSummary(s), true, 'guards: summary unlocked')
eq(progress.resumeTarget(s), '/pages/review/review', 'guards: resume review to create summary')

s.summaryCreatedAt = 6
eq(progress.resumeTarget(s), '/pages/city/city', 'guards: resume city after summary')

const notOnboarded = storage.createDefaultState()
eq(progress.resumeTarget(notOnboarded), '/pages/onboarding/onboarding', 'guards: resume onboarding')
eq(progress.canEnterSummary({ ...s, onboardedAt: null }), false, 'guards: summary needs onboarding')

/* ---------- 7. 埋点 ---------- */
for (const key of Object.keys(store)) delete store[key]
for (let i = 0; i < 210; i++) analytics.track('evt_' + i, { i })
const events = analytics.getEvents()
eq(events.length, 200, 'analytics capped at 200')
eq(events[199].name, 'evt_209', 'analytics keeps last event')
ok(EVENTS_ALL_PRESENT(), 'event names exported')
function EVENTS_ALL_PRESENT() {
  const keys = [
    'PAGE_VIEW', 'CITY_OPEN', 'PROLOGUE_DONE', 'ENCOUNTER_DONE', 'DOOR_OPEN', 'DOOR_DECIDED',
    'DOOR_REVISIT', 'ARCHIVE_OPEN', 'REVIEW_OPEN', 'SUMMARY_OPEN', 'SUMMARY_SHARED', 'CARD_SAVE',
    'MAP_OPEN', 'PLACE_VISIT', 'LIBRARY_OPEN', 'TERM_OPEN', 'FOLIO_OPEN', 'NOTE_SAVE',
    'FIGURE_OPEN', 'CHRONO_OPEN', 'EPILOGUE_OPEN', 'EPILOGUE_SAVE',
    'JOURNEY_RESTART', 'DATA_CLEAR'
  ]
  return keys.every((k) => typeof analytics.EVENTS[k] === 'string' && analytics.EVENTS[k])
}

/* ---------- 8. 海报绘制（纸本图录） ---------- */
const calls = []
const ctx = new Proxy(
  {},
  {
    get: (_, prop) => (...args) => {
      calls.push([prop, ...args])
      return undefined
    }
  }
)
const posterPayload = {
  achievement: {
    title: '文艺复兴·画布学徒 · 完整的旅人',
    quote: '你并非没有动摇，只是每一次抉择，都听从了同一种内心的秩序。',
    badges: [
      { id: 'truth', name: '求真的火种', sealChar: '真' },
      { id: 'sober', name: '权力的清醒者', sealChar: '醒' },
      { id: 'humanist', name: '人性的画师', sealChar: '人' },
      { id: 'traveler', name: '完整的旅人', sealChar: '旅' },
      { id: 'unshaken', name: '知行如一', sealChar: '一' }
    ]
  },
  dimensions: [
    { label: '行动原型', value: '画布' },
    { label: '处世之道', value: '反抗者' },
    { label: '求知之道', value: '公开者' },
    { label: '审美倾向', value: '写实派' }
  ],
  trajectory: [
    { doorId: 'A', eraYear: 1633, doorTitle: '审判天平', decisionLabel: '公开辩护' },
    { doorId: 'B', eraYear: 1512, doorTitle: '赞助合同', decisionLabel: '婉言拒绝' },
    { doorId: 'C', eraYear: 1497, doorTitle: '禁书抉择', decisionLabel: '哲学论述' },
    { doorId: 'D', eraYear: 1504, doorTitle: '美的标准', decisionLabel: '人性真实' }
  ],
  dateText: 'Florence, 2026.12.18',
  yearText: '1504'
}
drawPoster(ctx, posterPayload)
const texts = calls.filter((c) => c[0] === 'fillText').map((c) => c[1])
ok(calls.some((c) => c[0] === 'fillRect' && c[1] === 0 && c[2] === 0), 'poster paper fill')
ok(calls.some((c) => c[0] === 'setFillStyle' && c[1] === '#F3ECDF'), 'poster paper color token')
ok(calls.some((c) => c[0] === 'setFillStyle' && c[1] === '#B23A26'), 'poster vermilion seal')
ok(texts.includes('结 业 手 记'), 'poster title')
ok(texts.includes('A · 1633') && texts.includes('D · 1504'), 'poster trajectory eraYear')
ok(texts.includes('公开辩护') && texts.includes('人性真实'), 'poster trajectory decisions')
ok(texts.includes('真') && texts.includes('醒') && texts.includes('记'), 'poster seals')
ok(texts.includes('1504'), 'poster watermark year')
ok(calls.filter((c) => c[0] === 'strokeRect').length >= 2, 'poster double frame')
ok(!calls.some((c) => c[0] === 'draw'), 'drawPoster does not call draw')

const epCalls = []
const epCtx = new Proxy(
  {},
  {
    get: (_, prop) => (...args) => {
      epCalls.push([prop, ...args])
      return undefined
    }
  }
)
drawEpiloguePoster(epCtx, {
  title: '给画布学徒的一封信',
  salutation: '孩子：',
  paragraphs: ['第一段回信。', '第二段回信。'],
  signoff: '工坊主 · 写于佛罗伦萨的灯下',
  dateText: 'Florence, 2026.12.19',
  sealChar: '师'
})
const epTexts = epCalls.filter((c) => c[0] === 'fillText').map((c) => c[1])
ok(epCalls.some((c) => c[0] === 'fillRect' && c[1] === 0 && c[2] === 0), 'epilogue poster paper fill')
ok(epTexts.some((t) => String(t).includes('画布学徒')), 'epilogue poster title')
ok(epTexts.some((t) => String(t).includes('第一段')), 'epilogue poster paragraph')
ok(epTexts.includes('师'), 'epilogue poster seal char')
ok(epCalls.filter((c) => c[0] === 'strokeRect').length >= 2, 'epilogue poster double frame')
ok(!epCalls.some((c) => c[0] === 'draw'), 'drawEpiloguePoster does not call draw')

/* ---------- 9. 工程基线扫描 ---------- */
function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8')
}
function walk(dir, out = []) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = path.posix.join(dir, name)
    const stat = fs.statSync(path.join(ROOT, rel))
    if (stat.isDirectory()) walk(rel, out)
    else out.push(rel)
  }
  return out
}
const vueFiles = walk('pages').concat(walk('components')).filter((f) => f.endsWith('.vue')).concat(['App.vue'])
const styleFiles = ['uni.scss', 'styles/tokens.scss', 'styles/paper.scss']

// 旧变量 / 旧类名残留
for (const file of vueFiles.concat(styleFiles)) {
  const source = read(file)
  eq(/\$rn-/.test(source), false, file + ' has no $rn- token')
  eq(/\brn-(container|card|btn-gold)\b/.test(source), false, file + ' has no legacy rn- class')
}
for (const file of vueFiles) {
  const source = read(file)
  eq(/\brn-/.test(source), false, file + ' has no old rn- prefix')
  eq(/animate-(fade|slide|float|pop)/.test(source), false, file + ' has no legacy animate- class')
}

// 页面不使用 emoji 当作图标（字符类范围）
const emojiRe = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u
for (const file of vueFiles) {
  ok(!emojiRe.test(read(file)), file + ' has no emoji icon')
}

// 旧页面已清理、路由与文件一致
for (const legacy of ['pages/index/index.vue', 'pages/test/test.vue', 'pages/workshop/workshop.vue']) {
  eq(fs.existsSync(path.join(ROOT, legacy)), false, legacy + ' removed')
}
const pagesJson = JSON.parse(read('pages.json'))
eq(pagesJson.pages.length, 14, 'pages.json has 14 pages')
eq(pagesJson.pages[0].path, 'pages/city/city', 'city is first page')
eq(pagesJson.globalStyle.navigationStyle, 'custom', 'custom navigationStyle')
for (const page of pagesJson.pages) {
  ok(fs.existsSync(path.join(ROOT, page.path + '.vue')), page.path + ' exists')
}
const extendedRoutes = [
  'pages/map/map',
  'pages/library/library',
  'pages/folio/folio',
  'pages/figures/figures',
  'pages/chronology/chronology',
  'pages/epilogue/epilogue'
]
for (const route of extendedRoutes) {
  ok(pagesJson.pages.some((p) => p.path === route), route + ' registered')
}
const tabPaths = pagesJson.tabBar.list.map((t) => t.pagePath)
eq(tabPaths.join(','), 'pages/city/city,pages/journal/journal,pages/me/me', 'tabbar pages')
for (const tab of pagesJson.tabBar.list) {
  ok(pagesJson.pages.some((p) => p.path === tab.pagePath), tab.pagePath + ' registered')
  ok(fs.existsSync(path.join(ROOT, tab.iconPath)), tab.iconPath + ' exists')
  ok(fs.existsSync(path.join(ROOT, tab.selectedIconPath)), tab.selectedIconPath + ' exists')
}

// 禁止问卷感文案
const banned = ['第 1/4 题', '第1/4题', '得分', '问卷', '单选题']
for (const file of vueFiles) {
  const source = read(file)
  for (const word of banned) {
    eq(source.includes(word), false, `${file} avoids "${word}"`)
  }
}

// 页面与组件只引用 $pa-* 颜色 token（不写死色值）
for (const file of vueFiles) {
  const source = read(file)
  const style = source.match(/<style[^>]*>([\s\S]*?)<\/style>/)
  if (!style) continue
  const hex = style[1].match(/#[0-9a-fA-F]{3,8}\b/g) || []
  eq(hex.length, 0, file + ' style has no raw hex color (' + hex.join(',') + ')')
}

console.log(`ALL CHECKS PASSED (${checks} assertions)`)
