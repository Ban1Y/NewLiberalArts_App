/**
 * 复盘判定规则：维度 × 人格倾向 → 期望选择 / 点评 / 状态标签。
 * 覆盖全部 8 种人格倾向（A、B 共用 authorityTendency，C 用 tabooTendency，D 用 aestheticTendency）。
 */
export const REVIEW_RULES = {
  A: {
    dimension: '权威与真理',
    tendencyField: 'authorityTendency',
    tendencyLabel: '处世倾向',
    labels: { consistent: '始终如一', shift: '抉择偏移' },
    consistentType: 'success',
    shiftType: 'warning',
    rules: {
      顺从者: {
        expected: '撤回',
        consistent: '顺从是你的生存智慧，你的选择与你的本性一致。',
        shift: '在真实的压迫面前，你内心潜藏的反叛意志被唤醒了。'
      },
      协商者: {
        expected: '撤回',
        consistent: '你懂得在妥协中保存核心，这正是协商者的智慧。',
        shift: '你放弃了回旋余地，把妥协的智慧换成了孤注一掷的勇气。'
      },
      反抗者: {
        expected: '辩护',
        consistent: '你的言行高度统一，展现了极强的性格稳定性。',
        shift: '你学会了在现实中审时度势，明白有时退让是更深沉的坚持。'
      },
      自由者: {
        expected: '撤回',
        consistent: '公开的辩护未必适合你，隐秘的坚持同样是自由。',
        shift: '你不再隐匿，自由意志选择站到台前。'
      }
    },
    fallback: {
      consistent: '你的言行高度统一，展现了极强的性格稳定性。',
      shift: '你在生存与真理之间寻找着微妙的平衡。'
    }
  },
  B: {
    dimension: '艺术与权力',
    tendencyField: 'authorityTendency',
    tendencyLabel: '处世倾向',
    labels: { consistent: '从心而行', shift: '临场转向' },
    consistentType: 'success',
    shiftType: 'warning',
    rules: {
      顺从者: {
        expected: '签署',
        consistent: '你信任秩序与庇护，愿意在既定规则内完成作品。',
        shift: '你拒绝了权力的荫蔽，选择独自承担艺术的风险。'
      },
      协商者: {
        expected: '签署',
        consistent: '你看重的是在体系内完成更伟大的作品，这是一次深思熟虑的交换。',
        shift: '这一次你没有谈判，而是直接关上了门——或许你发现有些条款无法妥协。'
      },
      反抗者: {
        expected: '拒绝',
        consistent: '艺术不应成为权力的附庸，你的选择与你的天性一致。',
        shift: '你暂时收起了锋芒，决定先在权力的棋盘上站稳脚跟。'
      },
      自由者: {
        expected: '拒绝',
        consistent: '你拒绝被定义，也不愿让创作服务于任何政治叙事。',
        shift: '你相信在荫蔽之下仍能保留自由，这是一场危险的实验。'
      }
    },
    fallback: {
      consistent: '你的选择与你的处世倾向相互印证。',
      shift: '在庇护与自由之间，你做出了出人意料的选择。'
    }
  },
  C: {
    dimension: '知识与禁忌',
    tendencyField: 'tabooTendency',
    tendencyLabel: '求知倾向',
    labels: { consistent: '知行合一', shift: '动态调整' },
    consistentType: 'success',
    shiftType: 'info',
    rules: {
      销毁者: {
        expected: '思想',
        consistentLabel: '克制的守护',
        consistentType: 'special',
        consistent: '你本能地回避了更具冲击力的实证知识，只带走看似更“安全”的哲学——但思想同样会燃烧。',
        shift: '危险的知识偏偏对你有致命吸引力，你终究没能把它留在火里。'
      },
      守密者: {
        expected: '科学',
        consistent: '你对知识的守护方式完全符合你的本心。',
        shift: '对思想的渴求超越了你对安全感的追求。'
      },
      传播者: {
        expected: '思想',
        consistent: '让火种在黑暗中悄悄蔓延，正是你会做的事。',
        shift: '比起唤醒众人，你更先守住实证的火种。'
      },
      公开者: {
        expected: '思想',
        consistent: '真理应当照亮所有人，你的选择与你的信念一致。',
        shift: '在危机时刻，你更倾向于守护客观的实证知识。'
      }
    },
    fallback: {
      consistent: '你对知识的守护方式完全符合你的本心。',
      shift: '你对知识的价值有着独特的衡量标准。'
    }
  },
  D: {
    dimension: '神性与人性',
    tendencyField: 'aestheticTendency',
    tendencyLabel: '审美倾向',
    labels: { consistent: '审美如一', shift: '审美迁移' },
    consistentType: 'success',
    shiftType: 'info',
    rules: {
      古典派: {
        expected: '神性',
        consistent: '对古典完美与神圣秩序的致敬，正是你审美的起点。',
        shift: '市井的温情打动了你，古典的比例让位于真实的呼吸。'
      },
      写实派: {
        expected: '人性',
        consistent: '你看到的是人，而不是神坛上的符号。',
        shift: '你选择回到神圣的宁静，把现实的粗粝留在画框之外。'
      },
      叙事派: {
        expected: '神性',
        consistent: '宏大的神圣叙事仍是你画布的主线。',
        shift: '宏大的史诗里第一次有了普通人的面孔，你的叙事开始关心人本身。'
      },
      自由派: {
        expected: '人性',
        consistent: '你不愿复刻任何人，包括神；你只画你看见的灵魂。',
        shift: '你尝试收敛自我，回到一种更古老的秩序之中。'
      }
    },
    fallback: {
      consistent: '你的笔触与你的审美倾向相互印证。',
      shift: '在神性与人性之间，你找到了自己的第三条路。'
    }
  }
}
