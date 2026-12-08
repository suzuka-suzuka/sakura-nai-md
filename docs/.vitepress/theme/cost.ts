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

export function imageToolOutputSize(params: Pick<GenerationParams, 'model' | 'mode' | 'upscaledEnhance' | 'width' | 'height'>) {
  if (!isV5Model(params.model) || params.mode !== 'img2img' || !params.upscaledEnhance) {
    return { width: params.width, height: params.height }
  }
  const factor = Math.sqrt(3_145_728 / (params.width * params.height))
  return {
    width: Math.round(params.width * factor),
    height: Math.round(params.height * factor),
  }
}

export function estimateGenerationCost(params: GenerationParams, account: AccountProfile): CostBreakdown {
  const warnings: string[] = []
  const v5 = isV5Model(params.model)
  const v4 = isV4Model(params.model)
  const v45 = isV45Model(params.model)
  const medium = isMediumModel(params.model)

  const billed = imageToolOutputSize(params)
  const area = billed.width * billed.height
  const effectiveSteps = medium ? 14 : params.steps

  if (params.width * params.height > 3_145_728) {
    warnings.push('输入尺寸超过 3,145,728 像素上限')
  }
  if (params.width > 2048 || params.height > 2048 || params.width % 64 !== 0 || params.height % 64 !== 0) {
    warnings.push('生成尺寸需为 64 的倍数且单边不超过 2048')
  }

  const refsAllowed = params.mode !== 'infill'
  const directorSupported = refsAllowed && (v5 || v45)
  const vibeSupported = refsAllowed && v4

  let director = params.directorCount
  let vibes = params.vibeCount
  let uncached = Math.min(params.uncachedVibes, params.vibeCount)

  if (director > 0 && !directorSupported) {
    warnings.push(params.mode === 'infill' ? '局部重绘不支持精准参考图' : '当前模型不支持精准参考图（仅 V4.5 / V5 支持）')
    director = 0
  }
  if (vibes > 0 && !vibeSupported) {
    warnings.push(params.mode === 'infill' ? '局部重绘不支持 Vibe 参考图' : '当前模型不支持 Vibe（V5 暂不支持 Vibe，仅 V4 / V4.5 支持）')
    vibes = 0
    uncached = 0
  }
  if (director > 0 && vibes > 0) {
    warnings.push('精准参考图与 Vibe 不能同时使用（以下按精准参考图估算）')
    vibes = 0
    uncached = 0
  }

  const allowance = !v5 || account.hasV5Stamina
  const freeFirstImage = account.isOpus && allowance && area <= 1_048_576 && effectiveSteps <= 28
  const smea = params.mode === 'generate' && !v5 && !v4 && params.autoSmea
  const smeaMultiplier = smea ? (params.smeaDyn ? 1.4 : 1.2) : 1
  const strength = params.mode === 'generate' ? 1 : params.strength

  const rawBase = 2.951823174884865e-6 * area + 5.753298233447344e-7 * area * (medium ? 23 : effectiveSteps)
  const modelBase = medium ? rawBase / 1.75 : Math.ceil(rawBase)
  const perImageAnlas = Math.max(2, Math.ceil(modelBase * smeaMultiplier * (v5 ? 1.5 : 1) * strength))
  const baseAnlas = perImageAnlas * Math.max(0, params.nSamples - (freeFirstImage ? 1 : 0))

  const referenceAnlas = (director * 5 + (vibes > 0 ? Math.max(0, vibes - 4) * 2 : 0)) * params.nSamples
  const encodingAnlas = vibes > 0 ? uncached * 2 : 0
  const totalAnlas = baseAnlas + referenceAnlas + encodingAnlas

  const usesV5Stamina = freeFirstImage && v5
  const staminaCost = usesV5Stamina ? (medium ? 0.5 : 1) : 0
  const valid = perImageAnlas <= 140 && params.width * params.height <= 3_145_728

  if (perImageAnlas > 140) {
    warnings.push('单张基础消耗超过 140 Anlas 上限，请适当降低分辨率或步数')
  }

  return {
    totalAnlas,
    baseAnlas,
    referenceAnlas,
    encodingAnlas,
    perImageAnlas,
    billedWidth: billed.width,
    billedHeight: billed.height,
    billedArea: area,
    freeFirstImage,
    usesV5Stamina,
    staminaCost,
    valid,
    warnings,
  }
}

export function estimateUpscaleCost(width: number, height: number, isOpus: boolean): number | null {
  const area = width * height
  if (!Number.isFinite(area) || area <= 0 || area > 3_145_728) return null
  if (isOpus && area <= 640 * 640) return 0
  return area <= 1_048_576 ? 1 : area <= 1_747_627 ? 2 : area <= 2_446_678 ? 3 : 4
}

export function estimateAugmentCost(width: number, height: number, backgroundRemoval: boolean, isOpus: boolean): number | null {
  const rawArea = width * height
  if (!Number.isFinite(rawArea) || rawArea <= 0 || rawArea > 3_145_728) return null
  const area = Math.max(1_048_576, Math.min(3_145_728, rawArea))
  const base = Math.max(2, Math.ceil(2.951823174884865e-6 * area + 5.753298233447344e-7 * area * 28))
  if (backgroundRemoval) return base * 3 + 5
  return isOpus && area <= 1_048_576 ? 0 : base
}
