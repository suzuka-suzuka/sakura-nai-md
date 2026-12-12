// Official NovelAI Anlas pricing formula (aligned with sakura-nai-relay/src/cost.mjs)

export type GenMode = 'generate' | 'img2img' | 'infill'

export interface GenerationParams {
  model: string
  width: number
  height: number
  steps: number
  nSamples: number
  mode: GenMode
  strength: number
  autoSmea: boolean
  smeaDyn: boolean
  upscaledEnhance: boolean
  directorCount: number
  vibeCount: number
  uncachedVibes: number
}

export interface AccountProfile {
  isOpus: boolean
  hasV5Stamina: boolean
}

export interface CostBreakdown {
  totalAnlas: number
  baseAnlas: number
  referenceAnlas: number
  encodingAnlas: number
  perImageAnlas: number
  billedWidth: number
  billedHeight: number
  billedArea: number
  freeFirstImage: boolean
  usesV5Stamina: boolean
  staminaCost: number
  valid: boolean
  warnings: string[]
}

export const isV3Model = (model: string) => model === 'nai-diffusion-3' || model === 'nai-diffusion-furry-3'
export const isV4Model = (model: string) => model.startsWith('nai-diffusion-4')
export const isV45Model = (model: string) => model.startsWith('nai-diffusion-4-5-')
export const isV5Model = (model: string) => model.startsWith('nai-diffusion-5')
export const isMediumModel = (model: string) => model === 'nai-diffusion-5-full-medium'

// V5 Max 增强的「计费尺寸」（对齐 sakura-nai-relay/src/cost.mjs 及 NovelAI 官网前端）：
// 原图宽高按 16 向下取整后放大 2 倍，超过 3,145,728 像素时等比缩回并按 32 四舍五入（仍超限则向下取整）。
export function maxEnhanceBilledSize(width: number, height: number): { width: number; height: number } | null {
  const w = Math.floor(width / 16) * 16 * 2
  const h = Math.floor(height / 16) * 16 * 2
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null
  const k = Math.min(1, Math.sqrt(3_145_728 / (w * h)))
  let billedWidth = 32 * Math.round((w * k) / 32)
  let billedHeight = 32 * Math.round((h * k) / 32)
  if (billedWidth * billedHeight > 3_145_728) {
    billedWidth = 32 * Math.floor((w * k) / 32)
    billedHeight = 32 * Math.floor((h * k) / 32)
  }
  return billedWidth >= 32 && billedHeight >= 32 ? { width: billedWidth, height: billedHeight } : null
}

export function estimateGenerationCost(params: GenerationParams, account: AccountProfile): CostBreakdown {
  const warnings: string[] = []
  const v3 = isV3Model(params.model)
  const v5 = isV5Model(params.model)
  const v4 = isV4Model(params.model)
  const v45 = isV45Model(params.model)
  const medium = isMediumModel(params.model)

  const maxEnhance = v5 && params.mode === 'img2img' && params.upscaledEnhance
  const billed = maxEnhance ? maxEnhanceBilledSize(params.width, params.height) : { width: params.width, height: params.height }
  const area = billed ? billed.width * billed.height : NaN
  const effectiveSteps = medium ? 14 : params.steps

  if (params.width * params.height > 3_145_728) {
    warnings.push('输入尺寸超过 3,145,728 像素上限')
  }
  if (params.width < 64 || params.height < 64 || params.width % 64 !== 0 || params.height % 64 !== 0) {
    warnings.push('生成尺寸需为 64 的正整数倍')
  }
  if (!billed) {
    warnings.push('宽高比过于极端，无法执行 V5 Max 增强')
  }

  // 官网按模型 charRefInpainting 决定重绘能否带精准参考：V4.5 开启，V5 关闭；V5 Full Medium 均不支持精准参考。
  const directorSupported = v45 || (v5 && !medium && params.mode !== 'infill')
  // 编码 Vibe（计费）仅 V4 / V4.5 的非重绘模式支持；V3 的 Vibe 为缩放原图，文生图/图生图/重绘均可带且不收费。
  const paidVibeSupported = v4 && params.mode !== 'infill'

  let director = params.directorCount
  let vibes = params.vibeCount
  let uncached = Math.min(params.uncachedVibes, params.vibeCount)

  if (director > 0 && !directorSupported) {
    if (medium) {
      warnings.push('V5 Full Medium 不支持精准参考，请切换到 High 或移除精准参考图')
    } else if (params.mode === 'infill') {
      warnings.push('局部重绘的精准参考图仅支持 V4.5')
    } else {
      warnings.push('当前模型不支持精准参考图（仅 V4.5 / V5 Full High / V5 Curated 支持）')
    }
    director = 0
  }
  if (vibes > 0 && !paidVibeSupported) {
    if (!v3) {
      warnings.push(
        v5
          ? 'V5 暂不支持 Vibe 参考图'
          : params.mode === 'infill'
            ? '局部重绘的 Vibe 参考图仅支持 V3'
            : '当前模型不支持 Vibe（V5 暂不支持 Vibe）'
      )
    }
    vibes = 0
    uncached = 0
  }
  if (director > 0 && vibes > 0) {
    warnings.push('精准参考图与 Vibe 不能同时使用（以下按精准参考图估算）')
    vibes = 0
    uncached = 0
  }

  const allowance = !v5 || account.hasV5Stamina
  const freeFirstImage = !!billed && account.isOpus && allowance && area <= 1_048_576 && effectiveSteps <= 28
  const smea = params.mode === 'generate' && !v5 && !v4 && params.autoSmea
  const smeaMultiplier = smea ? (params.smeaDyn ? 1.4 : 1.2) : 1
  const strength = params.mode === 'generate' ? 1 : params.strength

  const rawBase = 2.951823174884865e-6 * area + 5.753298233447344e-7 * area * (medium ? 23 : effectiveSteps)
  const modelBase = medium ? rawBase / 1.75 : Math.ceil(rawBase)
  const perImageAnlas = billed ? Math.max(2, Math.ceil(modelBase * smeaMultiplier * (v5 ? 1.5 : 1) * strength)) : 0
  const baseAnlas = billed ? perImageAnlas * Math.max(0, params.nSamples - (freeFirstImage ? 1 : 0)) : 0

  const referenceAnlas = (director * 5 + (vibes > 0 ? Math.max(0, vibes - 4) * 2 : 0)) * params.nSamples
  const encodingAnlas = vibes > 0 ? uncached * 2 : 0
  const totalAnlas = billed ? baseAnlas + referenceAnlas + encodingAnlas : 0

  const usesV5Stamina = freeFirstImage && v5
  const staminaCost = usesV5Stamina ? (medium ? 0.5 : 1) : 0
  const dimsValid =
    params.width >= 64 &&
    params.height >= 64 &&
    params.width % 64 === 0 &&
    params.height % 64 === 0 &&
    params.width * params.height <= 3_145_728
  const valid = !!billed && dimsValid && perImageAnlas <= 140

  if (billed && perImageAnlas > 140) {
    warnings.push('单张基础消耗超过 140 Anlas 上限，请适当降低分辨率或步数')
  }

  return {
    totalAnlas,
    baseAnlas,
    referenceAnlas,
    encodingAnlas,
    perImageAnlas,
    billedWidth: billed ? billed.width : 0,
    billedHeight: billed ? billed.height : 0,
    billedArea: billed ? area : 0,
    freeFirstImage,
    usesV5Stamina,
    staminaCost,
    valid,
    warnings,
  }
}

export function estimateUpscaleCost(width: number, height: number): number | null {
  const area = width * height
  if (!Number.isFinite(area) || area <= 0 || area > 3_145_728) return null
  return area <= 1_048_576 ? 1 : area <= 1_747_627 ? 2 : area <= 2_446_678 ? 3 : 4
}

export function estimateAugmentCost(width: number, height: number, backgroundRemoval: boolean, isOpus: boolean): number | null {
  const rawArea = width * height
  if (
    !Number.isFinite(rawArea) ||
    width < 64 ||
    height < 64 ||
    width > 4096 ||
    height > 4096 ||
    rawArea <= 0 ||
    rawArea > 3_145_728
  ) {
    return null
  }
  let w = width
  let h = height
  if (w * h > 3_145_728) {
    const r = Math.sqrt(3_145_728 / (w * h))
    w = Math.floor(w * r)
    h = Math.floor(h * r)
  }
  if (w * h > 0 && w * h < 1_048_576) {
    const r = Math.sqrt(1_048_576 / (w * h))
    w = Math.floor(w * r)
    h = Math.floor(h * r)
  }
  const area = w * h <= 0 ? 1_048_576 : w * h
  const base = Math.max(2, Math.ceil(2.951823174884865e-6 * area + 5.753298233447344e-7 * area * 28))
  if (backgroundRemoval) return base * 3 + 5
  return isOpus && area <= 1_048_576 ? 0 : base
}
