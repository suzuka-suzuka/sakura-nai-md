<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  estimateAugmentCost,
  estimateGenerationCost,
  estimateUpscaleCost,
  isMediumModel,
  isV3Model,
  isV4Model,
  isV45Model,
  isV5Model,
  type GenMode,
} from '../cost'

type ToolTab = 'generate' | 'upscale' | 'augment'
type TierKey = 'opus_stamina' | 'opus_v45_only' | 'opus_no_stamina' | 'points_only'
type SmeaMode = 'off' | 'smea' | 'dyn'

const activeTab = ref<ToolTab>('generate')
const tier = ref<TierKey>('opus_stamina')

// Generation parameters
const model = ref('nai-diffusion-5-full')
const mode = ref<GenMode>('generate')
const preset = ref('832x1216')
const width = ref(832)
const height = ref(1216)
const steps = ref(28)
const nSamples = ref(1)
const strength = ref(0.7)
const smeaMode = ref<SmeaMode>('off')
const upscaledEnhance = ref(false)
const directorCount = ref(0)
const vibeCount = ref(0)
const uncachedVibes = ref(0)

// Upscale & Augment parameters
const toolW = ref(640)
const toolH = ref(640)
const augmentType = ref<'normal' | 'bg-removal'>('normal')

const presets = [
  { key: '832x1216', label: '832 × 1216（竖图 · 黄金小图）', w: 832, h: 1216 },
  { key: '1216x832', label: '1216 × 832（横图 · 黄金小图）', w: 1216, h: 832 },
  { key: '1024x1024', label: '1024 × 1024（方图 · 刚好上限）', w: 1024, h: 1024 },
  { key: '768x1024', label: '768 × 1024（小图）', w: 768, h: 1024 },
  { key: '512x512', label: '512 × 512（小图）', w: 512, h: 512 },
  { key: '1024x1536', label: '1024 × 1536（大图 · 超过小图上限）', w: 1024, h: 1536 },
  { key: '1472x1472', label: '1472 × 1472（超大正方形）', w: 1472, h: 1472 },
  { key: 'custom', label: '自定义尺寸（64 的倍数）', w: 0, h: 0 },
]

watch(preset, (val) => {
  const found = presets.find((p) => p.key === val)
  if (found && found.w > 0) {
    width.value = found.w
    height.value = found.h
  }
})

const isMed = computed(() => isMediumModel(model.value))
const isV5 = computed(() => isV5Model(model.value))
const isV4 = computed(() => isV4Model(model.value))
const isV3 = computed(() => isV3Model(model.value))
const canSmea = computed(() => isV3.value && mode.value === 'generate')
const canDirector = computed(() => isV45Model(model.value) || (isV5.value && !isMed.value && mode.value !== 'infill'))
const canVibe = computed(() => mode.value !== 'infill' && isV4.value)
const canMaxEnhance = computed(() => isV5.value && mode.value === 'img2img')

watch([model, mode], () => {
  if (!canSmea.value) smeaMode.value = 'off'
  if (!canMaxEnhance.value) upscaledEnhance.value = false
  if (!canDirector.value) directorCount.value = 0
  if (!canVibe.value) {
    vibeCount.value = 0
    uncachedVibes.value = 0
  }
  if (isMed.value) steps.value = 14
})

watch(directorCount, (val) => {
  if (val > 0) {
    vibeCount.value = 0
    uncachedVibes.value = 0
  }
})

watch(vibeCount, (val) => {
  if (val > 0) directorCount.value = 0
  if (uncachedVibes.value > val) uncachedVibes.value = val
})

const accountProfile = computed(() => {
  if (tier.value === 'opus_stamina') return { isOpus: true, hasV5Stamina: true }
  if (tier.value === 'opus_v45_only' || tier.value === 'opus_no_stamina') return { isOpus: true, hasV5Stamina: false }
  return { isOpus: false, hasV5Stamina: false }
})

const genResult = computed(() =>
  estimateGenerationCost(
    {
      model: model.value,
      width: Number(width.value) || 64,
      height: Number(height.value) || 64,
      steps: isMed.value ? 14 : Number(steps.value) || 28,
      nSamples: Number(nSamples.value) || 1,
      mode: mode.value,
      strength: Number(strength.value) || 0.7,
      autoSmea: canSmea.value && smeaMode.value !== 'off',
      smeaDyn: canSmea.value && smeaMode.value === 'dyn',
      upscaledEnhance: upscaledEnhance.value,
      directorCount: Number(directorCount.value) || 0,
      vibeCount: Number(vibeCount.value) || 0,
      uncachedVibes: Number(uncachedVibes.value) || 0,
    },
    accountProfile.value
  )
)

const upscaleResult = computed(() => estimateUpscaleCost(Number(toolW.value) || 0, Number(toolH.value) || 0))
const augmentResult = computed(() =>
  estimateAugmentCost(Number(toolW.value) || 0, Number(toolH.value) || 0, augmentType.value === 'bg-removal', accountProfile.value.isOpus)
)

const extraTip = computed(() => {
  if (tier.value === 'opus_v45_only' && (isV5.value || genResult.value.totalAnlas > 0)) {
    return '⚠️ 「月卡：V4.5 无限小图（无 V5 体力）」不含点数与 V5 体力，此组合会因无可用点数/体力被拒绝。请切换非 V5 模型（如 V4.5 / V4 / V3）并保持小图规格（无附加收费项）。'
  }
  if (tier.value === 'opus_no_stamina' && isV5.value) {
    return '💡 V5 体力已耗尽，继续使用 V5 会按官网标准扣点数；如无点数，切回非 V5 模型（V4.5 / V4 / V3）小图即可继续 0 点数无限免点生成。'
  }
  if (genResult.value.freeFirstImage && genResult.value.referenceAnlas + genResult.value.encodingAnlas > 0) {
    return '💡 基础生图已享受会员免点/体力权益，但精准参考（+5 点/张/参考）或 Vibe 编码/超额附加费仍需消耗点数（无点版套餐无法使用收费附加项）。'
  }
  return ''
})
</script>

<template>
  <div class="sk-calc">
    <div class="sk-calc-head">
      <div>
        <div class="sk-calc-title">🧮 交互式点数与 V5 体力精算器</div>
        <div class="sk-calc-sub">点数（Anlas）计算公式与 NovelAI 官网完全一致；实时核算小图权益、V5 体力、精准参考、Vibe、放大与图像工具消耗。</div>
      </div>
      <div class="sk-calc-tabs">
        <button type="button" :class="{ active: activeTab === 'generate' }" @click="activeTab = 'generate'">🎨 图像生成</button>
        <button type="button" :class="{ active: activeTab === 'upscale' }" @click="activeTab = 'upscale'">🔍 独立放大</button>
        <button type="button" :class="{ active: activeTab === 'augment' }" @click="activeTab = 'augment'">🛠️ 图像工具</button>
      </div>
    </div>

    <div class="sk-field-row">
      <label class="sk-field">
        <span>你的套餐状态</span>
        <select v-model="tier">
          <option value="opus_stamina">含 V5 体力 Opus 套餐（1天 / 4人 / 2人 / 独享 · 体力充足）</option>
          <option value="opus_v45_only">月卡：V4.5 无限小图（无 V5 体力 · 无点数）</option>
          <option value="opus_no_stamina">Opus 套餐（当日 V5 体力已用完）</option>
          <option value="points_only">纯点数包（100 点 / 2k 点 · 非 Opus）</option>
        </select>
      </label>
    </div>

    <!-- TAB 1: GENERATION -->
    <template v-if="activeTab === 'generate'">
      <div class="sk-calc-grid">
        <label class="sk-field">
          <span>选择模型</span>
          <select v-model="model">
            <option value="nai-diffusion-5-full">V5 Full 标准模式（1 体力/张）</option>
            <option value="nai-diffusion-5-full-medium">V5 Full Medium 节约模式（14步 · 0.5 体力/张 · 不支持精准参考）</option>
            <option value="nai-diffusion-5-curated">V5 Curated（1 体力/张）</option>
            <option value="nai-diffusion-4-5-full">V4.5 Full（会员小图无限免点）</option>
            <option value="nai-diffusion-4-5-curated">V4.5 Curated（会员小图无限免点）</option>
            <option value="nai-diffusion-4-full">V4 Full（会员小图无限免点）</option>
            <option value="nai-diffusion-3">V3 / Furry V3（支持 SMEA / DYN · 会员小图无限免点）</option>
          </select>
        </label>

        <label class="sk-field">
          <span>生成模式</span>
          <select v-model="mode">
            <option value="generate">文生图（Text-to-Image）</option>
            <option value="img2img">图生图 / 增强（Image-to-Image）</option>
            <option value="infill">局部重绘 / 扩图（Inpainting）</option>
          </select>
        </label>

        <label class="sk-field">
          <span>尺寸预设</span>
          <select v-model="preset">
            <option v-for="p in presets" :key="p.key" :value="p.key">{{ p.label }}</option>
          </select>
        </label>

        <div class="sk-field-pair">
          <label class="sk-field">
            <span>宽 (Width)</span>
            <input v-model.number="width" type="number" step="64" min="64" @input="preset = 'custom'" />
          </label>
          <label class="sk-field">
            <span>高 (Height)</span>
            <input v-model.number="height" type="number" step="64" min="64" @input="preset = 'custom'" />
          </label>
        </div>

        <label class="sk-field">
          <span>步数 (Steps){{ isMed ? ' · 节约模式锁定 14 步' : '' }}</span>
          <input v-model.number="steps" type="number" min="1" max="50" :disabled="isMed" />
        </label>

        <label class="sk-field">
          <span>单次张数 (Batch / n_samples)</span>
          <input v-model.number="nSamples" type="number" min="1" max="8" />
        </label>

        <label v-if="mode !== 'generate'" class="sk-field">
          <span>重绘 / 图生图强度 (Strength: {{ strength }})</span>
          <input v-model.number="strength" type="range" min="0.05" max="1" step="0.05" />
        </label>

        <label v-if="canSmea" class="sk-field">
          <span>V3 SMEA 模式（仅 V3 文生图按倍率加价，图生图/重绘不加价 · 不支持 DDIM）</span>
          <select v-model="smeaMode">
            <option value="off">关闭 SMEA（×1.0）</option>
            <option value="smea">普通 SMEA（sm: true · ×1.2）</option>
            <option value="dyn">动态 SMEA DYN（sm + sm_dyn · ×1.4）</option>
          </select>
        </label>

        <label v-if="canMaxEnhance" class="sk-field sk-checkbox-field">
          <span>V5 Max 增强（<code>upscaled_enhance: true</code>）</span>
          <div class="sk-check-wrap">
            <input v-model="upscaledEnhance" type="checkbox" />
            <span>启用（按官网计费尺寸核算：放大 2× 封顶 3.1MP；计费尺寸 ≤ 1MP 且 ≤ 28 步仍可走会员体力）</span>
          </div>
        </label>

        <label v-if="canDirector" class="sk-field">
          <span>精准参考图张数（每张输出 × 每张参考 +5 点）</span>
          <input v-model.number="directorCount" type="number" min="0" max="8" />
        </label>

        <template v-if="canVibe">
          <label class="sk-field">
            <span>Vibe 参考图总数（前 4 张免附加费，超 4 张每张 +2 点）</span>
            <input v-model.number="vibeCount" type="number" min="0" max="10" />
          </label>
          <label v-if="vibeCount > 0" class="sk-field">
            <span>其中未编码的新 Vibe 张数（首次编码 +2 点/张）</span>
            <input v-model.number="uncachedVibes" type="number" min="0" :max="vibeCount" />
          </label>
        </template>
      </div>

      <div class="sk-result-box" :class="{ invalid: !genResult.valid }">
        <div class="sk-result-metrics">
          <div class="sk-metric">
            <span class="sk-metric-label">预计消耗点数 (Anlas)</span>
            <span class="sk-metric-val primary">{{ genResult.totalAnlas }} 点</span>
          </div>
          <div class="sk-metric">
            <span class="sk-metric-label">预计消耗 V5 体力</span>
            <span class="sk-metric-val green">{{ genResult.staminaCost }} 张</span>
          </div>
          <div class="sk-metric">
            <span class="sk-metric-label">计费尺寸 / 总像素</span>
            <span class="sk-metric-val">
              {{ genResult.billedArea > 0 ? `${genResult.billedWidth}×${genResult.billedHeight}（${genResult.billedArea.toLocaleString()} px）` : '无法计算' }}
            </span>
          </div>
        </div>

        <div class="sk-breakdown">
          <span>基础生图：<strong>{{ genResult.baseAnlas }} 点</strong>（单张标准价 {{ genResult.perImageAnlas }} 点{{ genResult.freeFirstImage ? '，首张走会员小图/体力权益' : '' }}）</span>
          <span>参考图附加：<strong>{{ genResult.referenceAnlas }} 点</strong></span>
          <span>Vibe 首次编码：<strong>{{ genResult.encodingAnlas }} 点</strong></span>
        </div>

        <p v-if="extraTip" class="sk-calc-tip">{{ extraTip }}</p>
        <ul v-if="genResult.warnings.length" class="sk-calc-warns">
          <li v-for="w in genResult.warnings" :key="w">⚠️ {{ w }}</li>
        </ul>
      </div>
    </template>

    <!-- TAB 2: UPSCALE -->
    <template v-else-if="activeTab === 'upscale'">
      <div class="sk-calc-grid">
        <label class="sk-field">
          <span>原图宽度 (Width)</span>
          <input v-model.number="toolW" type="number" min="64" step="64" />
        </label>
        <label class="sk-field">
          <span>原图高度 (Height)</span>
          <input v-model.number="toolH" type="number" min="64" step="64" />
        </label>
      </div>
      <div class="sk-result-box">
        <div class="sk-result-metrics">
          <div class="sk-metric">
            <span class="sk-metric-label">独立放大预计消耗</span>
            <span class="sk-metric-val primary">{{ upscaleResult === null ? '尺寸超出上限' : `${upscaleResult} 点` }}</span>
          </div>
          <div class="sk-metric">
            <span class="sk-metric-label">输入总像素</span>
            <span class="sk-metric-val">{{ (toolW * toolH).toLocaleString() }} px</span>
          </div>
        </div>
        <p class="sk-calc-tip">
          独立放大（<code>/ai/upscale</code>）对所有套餐等级（含 Opus 会员）均按原图像素面积收取 1～4 Anlas（≤ 1,048,576 像素每次 1 点，最高支持输入 3,145,728 像素）；不消耗 V5 体力，无点数套餐不可使用。
        </p>
      </div>
    </template>

    <!-- TAB 3: AUGMENT IMAGE -->
    <template v-else>
      <div class="sk-calc-grid">
        <label class="sk-field">
          <span>图像工具类型</span>
          <select v-model="augmentType">
            <option value="normal">线稿 / 草图 / 去杂 / 上色 / 表情（Opus ≤ 1MP 免费）</option>
            <option value="bg-removal">去除背景 bg-removal（必扣点数：基础价 × 3 + 5）</option>
          </select>
        </label>
        <div class="sk-field-pair">
          <label class="sk-field">
            <span>原图宽度</span>
            <input v-model.number="toolW" type="number" min="64" max="4096" step="64" />
          </label>
          <label class="sk-field">
            <span>原图高度</span>
            <input v-model.number="toolH" type="number" min="64" max="4096" step="64" />
          </label>
        </div>
      </div>
      <div class="sk-result-box">
        <div class="sk-result-metrics">
          <div class="sk-metric">
            <span class="sk-metric-label">图像工具预计消耗</span>
            <span class="sk-metric-val primary">{{ augmentResult === null ? '尺寸无效或超出上限' : `${augmentResult} 点` }}</span>
          </div>
          <div class="sk-metric">
            <span class="sk-metric-label">输入总像素</span>
            <span class="sk-metric-val">{{ (toolW * toolH).toLocaleString() }} px</span>
          </div>
        </div>
        <p class="sk-calc-tip">
          宽高须在 64～4096 且总面积 ≤ 3,145,728 像素（不足 1MP 按官网规则等比放大至 1MP 后取整计价）。除去除背景（<code>bg-removal</code>）外，Opus 会员对 ≤ 1,048,576 像素（1MP）的图片使用线稿/草图/上色/去杂/表情工具均免费；超过 1MP 或非 Opus 按官网公式计费。
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.sk-calc {
  margin: 18px 0 24px;
  padding: 20px;
  border-radius: 16px;
  background: var(--sakura-surface);
  border: 1px solid var(--sakura-border);
  box-shadow: var(--sakura-shadow);
}

.sk-calc-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.sk-calc-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.sk-calc-sub {
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin-top: 2px;
}

.sk-calc-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.sk-calc-tabs button {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  border: 1px solid var(--sakura-border);
  background: var(--sakura-elevated);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.sk-calc-tabs button.active {
  background: var(--vp-c-brand-1);
  color: #ffffff;
  border-color: transparent;
}

.dark .sk-calc-tabs button.active {
  color: #1f141c;
}

.sk-field-row {
  margin-bottom: 12px;
}

.sk-calc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

@media (max-width: 680px) {
  .sk-calc-grid {
    grid-template-columns: 1fr;
  }
}

.sk-field-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.sk-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.sk-field select,
.sk-field input[type='number'] {
  width: 100%;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--sakura-border-strong);
  background: var(--sakura-elevated);
  color: var(--vp-c-text-1);
  font-size: 0.88rem;
}

.sk-field input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sk-check-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid var(--sakura-border);
  background: var(--sakura-elevated);
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.sk-result-box {
  padding: 16px;
  border-radius: 12px;
  background: var(--sakura-elevated);
  border: 1px solid var(--sakura-border-strong);
}

.sk-result-box.invalid {
  border-color: var(--sakura-red);
}

.sk-result-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 680px) {
  .sk-result-metrics {
    grid-template-columns: 1fr;
  }
}

.sk-metric {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sk-metric-label {
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
  font-weight: 600;
}

.sk-metric-val {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.sk-metric-val.primary {
  font-size: 1.35rem;
  color: var(--vp-c-brand-1);
}

.sk-metric-val.green {
  font-size: 1.35rem;
  color: var(--sakura-green);
}

.sk-breakdown {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--sakura-border);
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 0.84rem;
  color: var(--vp-c-text-2);
}

.sk-calc-tip {
  margin: 10px 0 0 !important;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.sk-calc-warns {
  margin: 10px 0 0 !important;
  padding-left: 18px !important;
  font-size: 0.85rem;
  color: var(--sakura-red);
}
</style>
