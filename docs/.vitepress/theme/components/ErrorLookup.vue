<script setup lang="ts">
import { computed, ref } from 'vue'

type CategoryKey = 'all' | 'auth' | 'quota' | 'params' | 'rate' | 'network'

interface ErrorItem {
  id: string
  category: Exclude<CategoryKey, 'all'>
  categoryLabel: string
  status: string
  title: string
  samples: string[]
  chargeNote: string
  causes: string[]
  fixes: string[]
}

const query = ref('')
const activeCat = ref<CategoryKey>('all')

const categories: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: '全部报错' },
  { key: 'auth', label: '🔑 鉴权与密钥' },
  { key: 'quota', label: '💰 额度与体力' },
  { key: 'params', label: '⚙️ 参数与功能限制' },
  { key: 'rate', label: '🚦 限流、防滥用与取消' },
  { key: 'network', label: '🌐 网络与服务异常' },
]

const errors: ErrorItem[] = [
  {
    id: 'auth-401',
    category: 'auth',
    categoryLabel: '鉴权与密钥',
    status: 'HTTP 401',
    title: '密钥无效 / 未填写 / 格式错误',
    samples: ['请填写中转密钥（skr_ 开头）', '此处不能填兑换码，请先兑换获取 skr_ 密钥', '请填写 skr_ 中转密钥，而非官方 Token', '中转密钥格式错误', '中转密钥无效或已失效', '401 Unauthorized'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '没有先去兑换页兑换，直接把购买得到的 CDK- 兑换码填进了客户端。',
      '在客户端输入框里手动多加了 Bearer 前缀或前后多复制了空格、换行符。',
      '密钥已被删除，或停用/过期满 30 天被自动清理。',
    ],
    fixes: [
      '先打开密钥兑换页（https://redeem.tenshimomone.com/）将 CDK- 兑换为 skr_ 开头密钥。',
      '客户端输入框只粘贴 skr_ 开头的完整密钥本身，不要加 Bearer。',
      '忘记保存密钥时，先在兑换页下方「本机已保存的密钥」查看，或切到「找回 / 查余额」凭最初开卡的 CDK- 兑换码 + 找回口令自助取回（如忘记口令再私信客服）。',
    ],
  },
  {
    id: 'auth-403-expired',
    category: 'auth',
    categoryLabel: '鉴权与密钥',
    status: 'HTTP 403',
    title: '密钥已过期（KEY_EXPIRED）或已停用',
    samples: ['KEY_EXPIRED', '中转密钥已过期，请联系管理员续期', '中转密钥已停用，请联系管理员'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '套餐有效天数已到期（有效天数自兑换成功那一刻起算）。',
      '该密钥当前处于停用状态。',
    ],
    fixes: [
      '前往淘宝或闲鱼「星绘补给站」购买新兑换码，在兑换页兑出新的 skr_ 密钥替换即可。',
      '若确认未到期却提示停用，请携 CDK- 兑换码私信客服核查。',
    ],
  },
  {
    id: 'auth-403-purpose',
    category: 'auth',
    categoryLabel: '鉴权与密钥',
    status: 'HTTP 403',
    title: '绘图密钥与小说密钥混用',
    samples: ['此接口需要小说专用密钥', '此接口需要绘图密钥', '酒馆聊天报模型错误'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '把绘图 skr_ 密钥填进了 Sakura Writer 写作网页、酒馆的主聊天模型或小说接口（/v1/*、/oa/v1/*、/ai/generate）。',
      '把小说月卡 skr_ 密钥填进了画图网页或绘图客户端。',
    ],
    fixes: [
      '绘图密钥与小说密钥独立鉴权，不能互用。',
      '酒馆配图时：绘图 skr_ 密钥只填在「画图插件」的 NovelAI 渠道；主聊天模型仍用你自己的聊天 LLM 或小说月卡专用密钥。',
    ],
  },
  {
    id: 'auth-403-cors',
    category: 'auth',
    categoryLabel: '鉴权与密钥',
    status: 'HTTP 403 / 405',
    title: '网站来源未授权（CORS）或请求方法错误',
    samples: ['该网站未获准连接中转，请联系管理员', '请求方法不支持', 'CORS policy blocked'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '从未经允许的第三方网页直接发起浏览器跨域请求。',
      '接口 HTTP 方法填错（如将 POST 生成接口误用 GET 调用，或接口路径拼错）。',
    ],
    fixes: [
      '网页端推荐使用官方配套的星绘画图网页（https://nai.tenshimomone.com/）与星绘在线写作网页（https://writer.tenshimomone.com/）。',
      '核对客户端 Base URL 是否填为 https://relay.tenshimomone.com/（小说 OpenAI 兼容端填 /v1）。',
    ],
  },
  {
    id: 'quota-402-tavern',
    category: 'quota',
    categoryLabel: '额度与体力',
    status: 'HTTP 402',
    title: '酒馆提示「402 无有效订阅」（实为点数或 V5 体力不足，并非订阅失效）',
    samples: ['402 无有效订阅', '无有效订阅', 'No active subscription', '酒馆 402', '订阅无效'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '酒馆（SillyTavern）及柏宝绘、小白X、智绘姬等画图插件收到 HTTP 402 时，会直接统一显示「402 无有效订阅」，不会展示中转返回的真实中文原因，极易让人误以为密钥或套餐失效。',
      '最常见原因是无点数套餐（如 V4.5 无限小图、4 人共享 Opus 无点版、1 天体验卡）或点数用尽后，开启了需要扣点的「精准参考」或「Vibe」功能。',
      '也可能是分辨率超过小图上限（> 1,048,576 像素）、步数 > 28、单次批量 > 1，或当前套餐无 V5 体力却选了 V5 模型。',
    ],
    fixes: [
      '密钥和套餐本身并未失效！请先在酒馆画图插件中关闭「精准参考（角色参考）」和「Vibe（画风参考）」。',
      '核对出图参数：尺寸保持 832×1216 或 1024×1024、步数 ≤ 28、单次 1 张；「V4.5 无限小图」月卡请使用非 V5 模型（如 V4.5 / V4 / V3，勿选 V5）。',
      '如需在酒馆使用精准参考或 Vibe，可购买纯点数码（100 点 / 2k 点）在兑换页「点数充值」直接充入原绘图密钥，或选用带点数余额的套餐；也可在「找回 / 查余额」核对当前剩余点数与 V5 体力。',
    ],
  },
  {
    id: 'quota-402-v45',
    category: 'quota',
    categoryLabel: '额度与体力',
    status: 'HTTP 402',
    title: '当前密钥不含 V5 体力',
    samples: ['Anlas 不足：不含 V5 体力（需 XX，可用 XX）'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '购买的是「月卡：V4.5 无限小图（无 V5 体力）」，但在网页或客户端里选了 V5 / V5 Medium 模型。',
    ],
    fixes: [
      '在模型下拉框中切换为任意非 V5 模型（推荐 V4.5，如 nai-diffusion-4-5-full / curated；V4、V3 / Furry V3 同样可用）。',
      '如需体验或长期使用 V5 模型，可选购含 V5 体力的 Opus 套餐。',
    ],
  },
  {
    id: 'quota-402-stamina',
    category: 'quota',
    categoryLabel: '额度与体力',
    status: 'HTTP 402',
    title: 'V5 体力已用完且无可用点数',
    samples: ['Anlas 不足：V5 体力已用完（需 XX，可用 XX）', 'V5 体力不足（并发占用），请稍后重试'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '当前周期的 V5 体力已消耗完毕，且账户内没有剩余点数可继续按点生成 V5。',
      '或者同时并发提交了多张 V5 请求，剩余体力已被前一条占用。',
    ],
    fixes: [
      '立即把模型切换为 V4.5 / V4 / V3 等非 V5 小图，即可继续 0 点数无限免点生成！',
      '等待到达下一个 24 小时恢复周期自动补回体力（按开卡时刻每满 24h 恢复）。',
      '日常抽卡建议切到 V5 Medium 节约模式（每张仅扣 0.5 张体力，可用张数翻倍）。',
    ],
  },
  {
    id: 'quota-402-extra',
    category: 'quota',
    categoryLabel: '额度与体力',
    status: 'HTTP 402',
    title: '参数超小图规格或开启了收费附加项，点数不足',
    samples: ['Anlas 不足：超出免费范围（需 XX，可用 XX）', 'Anlas 不足（需 XX，可用 XX）'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '分辨率超过 1,048,576 像素（例如 1024×1536），或步数 > 28 步，或单次张数 > 1。',
      '开启了需要额外扣点的功能：精准参考（每张参考 +5 点）、Vibe 首次编码（+2 点）或超过 4 张 Vibe、独立放大（1～4 点）、V5 Max 增强（计费尺寸超 1MP 时）、去除背景。',
      '使用的是纯点数包（100 点 / 2k 点）且余额已不足本次消耗。',
    ],
    fixes: [
      '无点版月卡用户：将尺寸调回 832×1216 或 1024×1024、步数 ≤ 28、单次 1 张，并关闭精准参考/超额 Vibe/超规格 V5 Max 增强，避免调用独立放大与去除背景；如需加点可购买 100 点或 2k 点数码在兑换页「点数充值」充入原绘图密钥。',
      '可用本站「交互式精算器」检查具体是哪一项产生了点数消耗。',
    ],
  },
  {
    id: 'quota-503-stamina',
    category: 'quota',
    categoryLabel: '额度与体力',
    status: 'HTTP 503',
    title: 'V5 体力通道暂时繁忙（UPSTREAM_STAMINA_UNAVAILABLE）',
    samples: ['UPSTREAM_STAMINA_UNAVAILABLE', '上游暂不可用，请稍后重试'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '高峰期 V5 免费体力通道暂时满载，系统为了保护你的余额，不会擅自改成扣你点数。',
    ],
    fixes: [
      '稍等片刻后重试，本次失败完全不扣点数与体力。',
      '若急需出图，可先切换为 V4.5 / V4 / V3 等非 V5 模型继续无限免点画小图。',
    ],
  },
  {
    id: 'params-400-size',
    category: 'params',
    categoryLabel: '参数与功能限制',
    status: 'HTTP 400',
    title: '分辨率、步数、张数或单张点数超限',
    samples: ['生成尺寸必须为 64 的倍数', '图片不能超过 3,145,728 像素', '单张消耗超过 140 Anlas，请降低分辨率或步数'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '宽高不是 64 的正整数倍，或总面积超过 3,145,728 像素（图像工具另要求单边 64～4096）。',
      '步数超过 50，或单次批量张数超过 8。',
      '大图叠加高步数导致单张基础消耗超过官方 140 Anlas 上限。',
    ],
    fixes: [
      '将宽高调整为 64 的倍数（推荐 832×1216 或 1024×1024），适当降低步数或分辨率。',
    ],
  },
  {
    id: 'params-400-ref',
    category: 'params',
    categoryLabel: '参数与功能限制',
    status: 'HTTP 400',
    title: '精准参考 / Vibe / 局部重绘 / 模型功能互斥',
    samples: [
      'V5 Full Medium 不支持精准参考，请切换到 High 或移除精准参考图',
      'V5 暂不支持 Vibe 参考图',
      '精准参考图仅支持 V4.5 / V5',
      '局部重绘的精准参考图仅支持 V4.5',
      '局部重绘的 Vibe 参考图仅支持 V3',
      '角色参考图与 Vibe 不能同时使用',
      '局部重绘必须使用对应的 inpainting 模型',
      '重绘原图/蒙版尺寸与生成画布不一致',
    ],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      'NovelAI 官方模型本身的功能限制：V5 Full Medium 不支持精准参考；V5 暂不支持 Vibe；V4 早期模型不支持精准参考；精准参考与 Vibe 互斥。',
      '局部重绘时，精准参考仅支持 V4.5（V5 重绘不支持），Vibe 仅支持 V3（V4 / V4.5 / V5 重绘不支持），且原图与黑白蒙版必须与请求尺寸完全一致。',
    ],
    fixes: [
      '用精准参考时选 V4.5、V5 Full（标准 High）或 V5 Curated 并清空 Vibe（切勿在 V5 Full Medium 下携带精准参考）。',
      '用 Vibe 时选 V4 / V4.5（或 V3）模型并清空精准参考图。',
      '局部重绘请使用对应模型的 inpainting 版本并确保原图与蒙版尺寸和画布一致；V5 重绘请清空精准参考，V4 / V4.5 / V5 重绘请清空 Vibe。',
    ],
  },
  {
    id: 'params-400-unsupported',
    category: 'params',
    categoryLabel: '参数与功能限制',
    status: 'HTTP 400',
    title: '启用了不受支持的旧参数或错误字段',
    samples: [
      '不支持内嵌 upscale，请改用独立放大',
      '动态 SMEA 需要同时开启 sm 和 sm_dyn',
      '动态 SMEA 仅支持 V3',
      'DDIM 不支持动态 SMEA',
      'Max 增强仅支持 V5 图生图',
      'Variety+ 参数无效或当前模型不支持',
      '放大仅支持 nai-diffusion-5-curated 模型',
    ],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '在生图请求里勾选了内嵌放大（upscale），或 V5 模型带入了 Variety+ 参数。',
      '在非 V3 模型或 DDIM 采样器下启用了动态 SMEA，或仅开启了 sm_dyn 而未同时开启 sm。',
      '非 V5 模型或非图生图模式开启了 upscaled_enhance。',
    ],
    fixes: [
      '关闭生图参数里的内置 upscale，需要放大请使用独立的「放大（Upscale）」按钮或接口。',
      '动态 SMEA（SMEA DYN）仅支持 V3 / Furry V3（文生图、图生图与重绘均可转发，但仅文生图按倍率加价），需同时开启普通 SMEA（sm）且不能使用 DDIM 采样器（V4.5 / V5 不需要 SMEA）；V5 模型请关闭 Variety+。',
    ],
  },
  {
    id: 'params-415',
    category: 'params',
    categoryLabel: '参数与功能限制',
    status: 'HTTP 415',
    title: '请求内容格式不受支持（Content-Type 错误）',
    samples: ['需要 JSON 或受支持的图片表单', '小说请求需要 JSON', 'HTTP 415'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '自定义客户端或 API 调试调用时未正确设置 Content-Type: application/json（或绘图 multipart/form-data）。',
      '小说接口提交了非 JSON 正文。',
    ],
    fixes: [
      '确认请求头包含 Content-Type: application/json（绘图客户端如 Aaalice 使用 multipart/form-data 已原生支持）。',
    ],
  },
  {
    id: 'params-409',
    category: 'params',
    categoryLabel: '参数与功能限制',
    status: 'HTTP 409',
    title: '重复提交了相同的幂等编号（Idempotency-Key）',
    samples: ['该请求已受理，请勿重复提交', 'HTTP 409'],
    chargeNote: '不重复扣费',
    causes: [
      '同一密钥在上一条请求结束后，于请求头中重复使用了之前已受理过的 Idempotency-Key（若上一条请求尚未结束，则会优先返回并发 429）。',
    ],
    fixes: [
      '这是防重复扣费保护机制：每次发起新的生成请求时，请生成新的随机 Idempotency-Key（或不传该请求头）。',
    ],
  },
  {
    id: 'rate-403-abuse',
    category: 'rate',
    categoryLabel: '限流、防滥用与取消',
    status: 'HTTP 403',
    title: '触发防滥用限制（USAGE_RESTRICTED）',
    samples: [
      'USAGE_RESTRICTED',
      '检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能暂时受限。',
      '检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能已封禁。',
      'permission_error',
    ],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '本站免费生成面向个人正常手动交互式使用，禁止自动化生成、脚本调用、无人值守挂机跑批、刷量及转售等滥用行为。',
      '首次触发时免费生成功能暂时受限，恢复后再次触发将被封禁。两种情况均返回 HTTP 403（错误码 USAGE_RESTRICTED，OpenAI 兼容接口同时含 error.type=permission_error），不附带 Retry-After。',
      '此限制仅影响免费生成（非 V5 会员免点小图、免费图像工具与小说文本生成）；消耗点数（Anlas）或 V5 体力的生成不受此限制影响。',
    ],
    fixes: [
      '请停止脚本调用、自动化跑批、无人值守挂机、刷量或多人共用等行为，并关闭客户端的自动循环重试功能。',
      '被拒请求不会转发上游、100% 不扣点数且不扣 V5 体力。',
      '正常个人手动使用一般不会触发此限制；如确认为正常使用误触发，可携带报错截图与 X-Request-Id 联系客服核查。',
    ],
  },
  {
    id: 'rate-429',
    category: 'rate',
    categoryLabel: '限流、防滥用与取消',
    status: 'HTTP 429',
    title: '单密钥并发限制（请等上一次生成结束后再试。）或上游临时限流',
    samples: ['请等上一次生成结束后再试。', '429 Too Many Requests', '上游限流，未扣点数', '小说上游限流，请稍后重试', 'Concurrent generation is locked'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '本站与 NovelAI 官方一样限制并发生成：每枚 skr_ 密钥（绘图与小说均适用）同一时间仅受理 1 个生成请求，上一条未完成时新提交不再排队，直接返回 429「请等上一次生成结束后再试。」（不附带 Retry-After）。',
      '常见于短时间连续点击、多个标签页/客户端共用同一密钥同时出图，或上一条已发往上游的绘图刚中途断开/刷新仍在结算期间就立刻重试。',
      '高峰期若 NovelAI 上游本身临时限流，也可能返回 429（如「上游限流，未扣点数」「小说上游限流，请稍后重试」或上游提示 Concurrent generation is locked）。',
    ],
    fixes: [
      '收到 429 不代表账号被封或密钥失效，且本次失败 100% 不扣点数、不扣 V5 体力（余额、模型列表与标签查询不占用生成名额）。',
      '请等待上一条生成彻底完成（刚中途断开的绘图任务需多等几秒待结算完成）后再点下一次，避免连点或多端同时提交。',
      '如提示上游限流或响应附带 Retry-After，请稍等几秒再试，并关闭客户端的自动循环重试功能。',
    ],
  },
  {
    id: 'rate-499',
    category: 'rate',
    categoryLabel: '限流、防滥用与取消',
    status: 'HTTP 499',
    title: '客户端主动断开或请求超时取消',
    samples: ['客户端断开连接，请求已取消', '排队请求已取消', '等待请求已取消', 'AbortError'],
    chargeNote: '排队期取消不扣费',
    causes: [
      '生图或小说请求还在上传或排队时，你刷新了页面、点了停止按钮，或客户端设置了过短的超时时间提前断开了连接。',
    ],
    fixes: [
      '在转发给上游前的等待/排队阶段断开连接不会扣除任何点数或体力，并会立即释放密钥并发名额。',
      '若绘图请求已经发往上游，即使客户端中途断开，服务端仍会等待最终结果结算，结算前该密钥仍处于占用状态（立刻重试会收到 429「请等上一次生成结束后再试。」）；小说请求则会随客户端断开而取消。建议在客户端把超时时间设在 60 秒以上。',
    ],
  },
  {
    id: 'net-502',
    category: 'network',
    categoryLabel: '网络与服务异常',
    status: 'HTTP 502 / 500',
    title: '生成中断、返回结果不完整或上游临时波动',
    samples: ['未返回完整生成结果，未扣点数', '生成失败，未扣点数', 'NovelAI 异常（HTTP 5xx）'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      'NovelAI 官网服务临时波动，或生成流在传输中途断开导致缺图/截断。',
    ],
    fixes: [
      '系统会自动校验结果完整性，缺图或中断均判定为失败且绝不扣除点数与体力。',
      '直接重新点击生成即可；如持续出现请稍候几分钟再试。',
    ],
  },
  {
    id: 'net-503-novelai',
    category: 'network',
    categoryLabel: '网络与服务异常',
    status: 'HTTP 503',
    title: 'NovelAI 官方服务维护或临时故障（NOVELAI_UNAVAILABLE）',
    samples: ['NOVELAI_UNAVAILABLE', 'NovelAI 官方服务当前不可用，可能正在维护或出现故障'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '这是 NovelAI 官方服务本身正在维护、宕机或出现波动，并非本站中转故障，也不是你的密钥或套餐失效。',
      '绘图与小说接口分别判断官方服务状态，可能出现仅其中一侧暂时不可用的情况。',
    ],
    fixes: [
      '本次失败完全不扣点数与 V5 体力，无需更换密钥或反复重配客户端。',
      '等待 NovelAI 官方服务恢复后中转会自动恢复可用，请稍等几分钟再试或留意官方维护公告。',
    ],
  },
  {
    id: 'net-503',
    category: 'network',
    categoryLabel: '网络与服务异常',
    status: 'HTTP 503',
    title: '服务维护暂停或当前模型暂不可用',
    samples: ['中转已暂停', '暂无可用线路支持该模型，请稍后重试或换模型', '上游账号异常，请稍后重试（未扣点数）', '暂无可用线路，请联系管理员', '服务额度不足，请联系管理员'],
    chargeNote: '不扣点 / 不扣体力',
    causes: [
      '站长临时维护中，或所选小说模型暂时不可用。',
    ],
    fixes: [
      '稍等片刻后重试；小说用户可先尝试切换模型，或通过下单平台私信客服确认维护状态。',
    ],
  },
  {
    id: 'net-fetch',
    category: 'network',
    categoryLabel: '网络与服务异常',
    status: '网络错误',
    title: '生图慢 / 无法连接 / Failed to fetch / Timeout / 网页打不开',
    samples: ['生图慢', '无法连接', 'Failed to fetch', 'TypeError: NetworkError', 'ERR_CONNECTION_TIMED_OUT', 'Connection reset'],
    chargeNote: '请求未到达，不扣费',
    causes: [
      '未使用「魔法 / 梯子（科学上网）」，直接连接受国内运营商网络波动或跨境线路阻断影响，导致生图很慢、超时或无法连接。',
      '代理软件节点不稳定、规则分流异常，或桌面/手机客户端未跟随系统代理。',
      '客户端填错了接口域名（例如多写了路径或拼写错误）。',
    ],
    fixes: [
      '使用本站服务强烈建议开启稳定的「魔法 / 梯子（科学上网）」，如已开启仍生图慢或连不上，请更换更稳定的节点后重试。',
      '桌面或手机客户端用户，请确认已开启系统代理或在客户端内手动配置代理。',
      '核对接口地址是否为 https://relay.tenshimomone.com/（不要写成 nai.tenshimomone.com、writer.tenshimomone.com 或 redeem.tenshimomone.com）。',
    ],
  },
]

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return errors.filter((item) => {
    if (activeCat.value !== 'all' && item.category !== activeCat.value) return false
    if (!q) return true
    const haystack = [
      item.status,
      item.title,
      item.categoryLabel,
      ...item.samples,
      ...item.causes,
      ...item.fixes,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
})
</script>

<template>
  <div class="sk-err-center">
    <div class="sk-safe-banner">
      <div class="sk-safe-title">🛡️ 扣费安心保障：以下所有失败情况均「100% 不扣点数、不扣 V5 体力」</div>
      <p>
        包括 <strong>400 参数拒绝</strong>、<strong>401/403 鉴权与防滥用限制</strong>、<strong>402 余额/体力不足</strong>、<strong>409 重复提交</strong>、<strong>429 并发/限流</strong>、<strong>502 缺图/断流</strong>、<strong>503 服务繁忙或维护</strong>，以及<strong>排队等待期间主动取消</strong>。系统只有在确认完整生成结果后才会结算。
      </p>
    </div>

    <div class="sk-err-controls">
      <input
        v-model="query"
        type="search"
        class="sk-err-search"
        placeholder="🔎 输入报错关键词或状态码快速过滤，如：402、无有效订阅、403、USAGE_RESTRICTED、429、请等上一次、Vibe、精准参考、KEY_EXPIRED..."
      />
      <div class="sk-err-cats">
        <button
          v-for="cat in categories"
          :key="cat.key"
          type="button"
          :class="{ active: activeCat === cat.key }"
          @click="activeCat = cat.key"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <div class="sk-err-count">共匹配 <strong>{{ filtered.length }}</strong> 条报错说明</div>

    <div v-if="filtered.length === 0" class="sk-err-empty">
      没有找到匹配「{{ query }}」的记录。请尝试缩短关键词（例如只搜数字状态码），或携带<strong>报错截图</strong>与 <code>X-Request-Id</code> 私信店铺客服排查。
    </div>

    <div v-else class="sk-err-list">
      <article v-for="item in filtered" :key="item.id" class="sk-err-card">
        <div class="sk-err-head">
          <div class="sk-err-head-left">
            <span class="sk-badge sk-badge-red">{{ item.status }}</span>
            <span class="sk-badge sk-badge-sakura">{{ item.categoryLabel }}</span>
            <h3>{{ item.title }}</h3>
          </div>
          <span class="sk-badge sk-badge-green">{{ item.chargeNote }}</span>
        </div>

        <div class="sk-err-samples">
          <span class="sk-err-label">常见提示：</span>
          <code v-for="s in item.samples" :key="s">{{ s }}</code>
        </div>

        <div class="sk-err-cols">
          <div>
            <div class="sk-err-sub">可能原因</div>
            <ul>
              <li v-for="c in item.causes" :key="c">{{ c }}</li>
            </ul>
          </div>
          <div>
            <div class="sk-err-sub">解决方法</div>
            <ul>
              <li v-for="f in item.fixes" :key="f">{{ f }}</li>
              <li v-if="item.id === 'rate-403-abuse' || item.id === 'rate-429'">
                <a href="https://x.com/novelaiofficial/status/2128920798425444491" target="_blank" rel="noopener noreferrer">NovelAI 官方原推</a>
                · <a href="/assets/novelai-api-policy.jpg" target="_blank" rel="noopener noreferrer">中文翻译截图（节选）</a>
                · <a href="https://novelai.net/terms" target="_blank" rel="noopener noreferrer">服务条款 9.1.6 / 9.2</a>
              </li>
            </ul>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.sk-safe-banner {
  margin: 16px 0 20px;
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--sakura-green-bg);
  border: 1px solid rgba(5, 150, 105, 0.35);
}

.sk-safe-title {
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--sakura-green);
  margin-bottom: 6px;
}

.sk-safe-banner p {
  margin: 0 !important;
  font-size: 0.88rem;
  line-height: 1.65;
  color: var(--vp-c-text-1);
}

.sk-err-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.sk-err-search {
  width: 100%;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid var(--sakura-border-strong);
  background: var(--sakura-surface);
  color: var(--vp-c-text-1);
  font-size: 0.92rem;
}

.sk-err-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sk-err-cats button {
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 0.83rem;
  font-weight: 700;
  border: 1px solid var(--sakura-border);
  background: var(--sakura-surface);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.sk-err-cats button.active {
  background: var(--vp-c-brand-1);
  color: #ffffff;
  border-color: transparent;
}

.dark .sk-err-cats button.active {
  color: #1f141c;
}

.sk-err-count {
  font-size: 0.84rem;
  color: var(--vp-c-text-3);
  margin-bottom: 12px;
}

.sk-err-empty {
  padding: 24px;
  border-radius: 14px;
  background: var(--sakura-surface);
  border: 1px dashed var(--sakura-border-strong);
  text-align: center;
  color: var(--vp-c-text-2);
}

.sk-err-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sk-err-card {
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--sakura-surface);
  border: 1px solid var(--sakura-border);
  box-shadow: var(--sakura-shadow);
}

.sk-err-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.sk-err-head-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sk-err-head h3 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1rem !important;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.sk-err-samples {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 0.82rem;
}

.sk-err-label {
  color: var(--vp-c-text-3);
  font-weight: 700;
}

.sk-err-samples code {
  font-size: 0.8rem;
}

.sk-err-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding-top: 10px;
  border-top: 1px dashed var(--sakura-border);
}

@media (max-width: 720px) {
  .sk-err-cols {
    grid-template-columns: 1fr;
  }
}

.sk-err-sub {
  font-size: 0.83rem;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  margin-bottom: 4px;
}

.sk-err-cols ul {
  margin: 0 !important;
  padding-left: 18px !important;
  font-size: 0.87rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.sk-err-cols li + li {
  margin-top: 4px;
}
</style>
