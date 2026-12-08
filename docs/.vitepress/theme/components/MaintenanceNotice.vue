<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const MAINTENANCE_START = Date.parse('2026-12-08T17:00:00Z') // 北京时间 2026-12-09 01:00
const PRE_NOTICE_START = MAINTENANCE_START - 2 * 60 * 60 * 1000 // 提前 2 小时（北京时间 2026-12-08 23:00）
const MAINTENANCE_END = Date.parse('2026-12-08T23:00:00Z') // 北京时间 2026-12-09 07:00
const NOTICE_URL = 'https://status.novelai.net/pages/maintenance/654839612cedb404d4d5f578/6b1331de21e01b03cf7902e2'
const STATUS_URL = 'https://status.novelai.net/'
const SESSION_KEY_PREFIX = 'sakura-nai-maint-20261208-'

type Phase = 'upcoming' | 'active' | 'ended'

const mounted = ref(false)
const now = ref(0)
const modalOpen = ref(false)
const bannerRef = ref<HTMLElement | null>(null)

let tickTimer: ReturnType<typeof setInterval> | null = null
let resizeObserver: ResizeObserver | null = null

const phase = computed<Phase>(() => {
  if (!mounted.value) return 'ended'
  if (now.value < PRE_NOTICE_START || now.value >= MAINTENANCE_END) return 'ended'
  if (now.value >= MAINTENANCE_START) return 'active'
  return 'upcoming'
})

const visible = computed(() => phase.value !== 'ended')
const isActive = computed(() => phase.value === 'active')

const countdownText = computed(() => {
  if (!visible.value) return ''
  const target = isActive.value ? MAINTENANCE_END : MAINTENANCE_START
  const diffMs = Math.max(0, target - now.value)
  const totalMinutes = Math.ceil(diffMs / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const duration = hours > 0 ? (minutes > 0 ? `${hours} 小时 ${minutes} 分钟` : `${hours} 小时`) : `${minutes} 分钟`
  return isActive.value ? `距离预计结束约 ${duration}` : `距离维护开始约 ${duration}`
})

function syncLayoutTopHeight() {
  if (typeof document === 'undefined') return
  const h = visible.value && bannerRef.value ? Math.ceil(bannerRef.value.getBoundingClientRect().height) : 0
  document.documentElement.style.setProperty('--vp-layout-top-height', `${h}px`)
}

function maybeAutoOpenModal(currentPhase: Phase) {
  if (currentPhase === 'ended' || typeof window === 'undefined') {
    modalOpen.value = false
    return
  }
  const storageKey = `${SESSION_KEY_PREFIX}${currentPhase}`
  try {
    if (window.sessionStorage.getItem(storageKey) === '1') return
    window.sessionStorage.setItem(storageKey, '1')
  } catch {
    // Ignore storage errors (e.g. private browsing) and still show modal once.
  }
  modalOpen.value = true
}

function openModal() {
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && modalOpen.value) {
    e.preventDefault()
    closeModal()
  }
}

watch(phase, async (nextPhase, prevPhase) => {
  if (nextPhase !== prevPhase) {
    maybeAutoOpenModal(nextPhase)
  }
  await nextTick()
  if (resizeObserver) {
    resizeObserver.disconnect()
    if (bannerRef.value) resizeObserver.observe(bannerRef.value)
  }
  syncLayoutTopHeight()
})

watch(modalOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(async () => {
  now.value = Date.now()
  mounted.value = true

  await nextTick()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(syncLayoutTopHeight)
    if (bannerRef.value) resizeObserver.observe(bannerRef.value)
  }
  syncLayoutTopHeight()

  window.addEventListener('resize', syncLayoutTopHeight)
  document.addEventListener('keydown', handleKeydown)

  tickTimer = setInterval(() => {
    now.value = Date.now()
  }, 30000)
})

onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
  if (resizeObserver) resizeObserver.disconnect()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncLayoutTopHeight)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', handleKeydown)
    document.documentElement.style.setProperty('--vp-layout-top-height', '0px')
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <div
    v-if="visible"
    ref="bannerRef"
    class="sk-maint-banner"
    :class="{ 'is-active': isActive }"
    role="region"
    aria-label="NovelAI 官方维护通知"
  >
    <div class="sk-maint-banner-inner">
      <div class="sk-maint-banner-text">
        <span class="sk-maint-pill">{{ isActive ? '官方维护中' : '维护预告' }}</span>
        <span v-if="isActive">
          NovelAI 官方正在例行维护（预计北京时间 <strong>12月9日 07:00</strong> 前恢复），期间绘图与小说服务暂不可用。
        </span>
        <span v-else>
          NovelAI 官方将于北京时间 <strong>12月9日 01:00 – 07:00</strong> 停服维护（最长约 6 小时），期间绘图与小说暂不可用。
        </span>
      </div>
      <div class="sk-maint-banner-actions">
        <button type="button" class="sk-maint-btn-detail" @click="openModal">查看详情</button>
        <a
          :href="NOTICE_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="sk-maint-link sk-no-ext-icon"
        >
          官方通知 ↗
        </a>
      </div>
    </div>
  </div>

  <Teleport to="body">
    <div
      v-if="visible && modalOpen"
      class="sk-maint-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sk-maint-title"
      @click.self="closeModal"
    >
      <div class="sk-maint-modal" :class="{ 'is-active': isActive }">
        <div class="sk-maint-modal-head">
          <div class="sk-maint-modal-badges">
            <span class="sk-badge" :class="isActive ? 'sk-badge-red' : 'sk-badge-amber'">
              {{ isActive ? '⚠️ 官方维护中' : '📢 NovelAI 官方维护预告' }}
            </span>
            <span v-if="countdownText" class="sk-maint-countdown">{{ countdownText }}</span>
          </div>
          <button type="button" class="sk-maint-close" aria-label="关闭通知" @click="closeModal">✕</button>
        </div>

        <h2 id="sk-maint-title" class="sk-maint-title">
          {{ isActive ? 'NovelAI 官方正在进行大规模例行维护' : 'NovelAI 官方即将进行停服维护' }}
        </h2>

        <p class="sk-maint-desc">
          {{
            isActive
              ? '当前 NovelAI 上游服务器正在维护，所有绘图与小说生成请求均会暂时失败，属于官方停服维护，并非本站或您的密钥异常。'
              : '为提升服务长期稳定性，NovelAI 官方将于今晚凌晨进行全站停服维护。维护期间无法绘图或生成小说，请提前做好安排。'
          }}
        </p>

        <div class="sk-maint-grid">
          <div class="sk-maint-row">
            <span class="sk-maint-label">维护时间（北京时间）</span>
            <span class="sk-maint-value"><strong>2026年12月9日（周三）01:00 – 07:00</strong>（最长约 6 小时）</span>
          </div>
          <div class="sk-maint-row">
            <span class="sk-maint-label">官方原定时间（UTC）</span>
            <span class="sk-maint-value">Dec 8, 2026 17:00 – 23:00 UTC</span>
          </div>
          <div class="sk-maint-row">
            <span class="sk-maint-label">受影响服务</span>
            <span class="sk-maint-value">绘图模型、小说文本生成、登录、支付与 NovelAI Explore 全站不可用</span>
          </div>
          <div class="sk-maint-row">
            <span class="sk-maint-label">温馨提示</span>
            <span class="sk-maint-value">无需重新兑换或重置密钥，官方维护结束后服务会自动恢复（实际恢复时间以官方状态页为准）</span>
          </div>
        </div>

        <div class="sk-maint-footer">
          <div class="sk-maint-ext-links">
            <a
              :href="NOTICE_URL"
              target="_blank"
              rel="noopener noreferrer"
              class="sk-maint-btn-outline sk-no-ext-icon"
            >
              查看官方维护通知 ↗
            </a>
            <a
              :href="STATUS_URL"
              target="_blank"
              rel="noopener noreferrer"
              class="sk-maint-btn-ghost sk-no-ext-icon"
            >
              官方实时状态页 ↗
            </a>
          </div>
          <button type="button" class="sk-maint-btn-primary" @click="closeModal">我知道了</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.sk-maint-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  background: linear-gradient(90deg, #fff5e6 0%, #fff0f4 100%);
  border-bottom: 1px solid rgba(217, 119, 6, 0.28);
  color: #4a2d12;
  font-size: 0.84rem;
  line-height: 1.45;
}

.dark .sk-maint-banner {
  background: linear-gradient(90deg, #2b2116 0%, #2a1822 100%);
  border-bottom-color: rgba(251, 191, 36, 0.28);
  color: #fde8c8;
}

.sk-maint-banner.is-active {
  background: linear-gradient(90deg, #ffe9ef 0%, #fff0f3 100%);
  border-bottom-color: rgba(225, 29, 72, 0.34);
  color: #5b1024;
}

.dark .sk-maint-banner.is-active {
  background: linear-gradient(90deg, #351420 0%, #2a141d 100%);
  border-bottom-color: rgba(251, 113, 133, 0.35);
  color: #ffe2e8;
}

.sk-maint-banner-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px 14px;
  flex-wrap: wrap;
}

.sk-maint-banner-text {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sk-maint-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 800;
  background: rgba(217, 119, 6, 0.16);
  color: #b45309;
  flex-shrink: 0;
}

.dark .sk-maint-pill {
  background: rgba(251, 191, 36, 0.2);
  color: #fcd34d;
}

.sk-maint-banner.is-active .sk-maint-pill {
  background: rgba(225, 29, 72, 0.16);
  color: #be123c;
}

.dark .sk-maint-banner.is-active .sk-maint-pill {
  background: rgba(251, 113, 133, 0.22);
  color: #fda4af;
}

.sk-maint-banner-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.sk-maint-btn-detail,
.sk-maint-link {
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
}

.sk-maint-btn-detail {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
  opacity: 0.9;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}

.sk-maint-btn-detail:hover {
  opacity: 1;
  background: rgba(0, 0, 0, 0.05);
}

.dark .sk-maint-btn-detail:hover {
  background: rgba(255, 255, 255, 0.08);
}

.sk-maint-link {
  color: var(--vp-c-brand-1);
}

.sk-maint-link:hover {
  text-decoration: underline;
}

.sk-maint-backdrop {
  position: fixed;
  inset: 0;
  z-index: 280;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(16, 11, 20, 0.64);
  backdrop-filter: blur(5px);
}

.sk-maint-modal {
  width: 100%;
  max-width: 540px;
  max-height: min(90vh, 720px);
  overflow-y: auto;
  border-radius: 18px;
  background: var(--sakura-surface);
  border: 1px solid var(--sakura-border-strong);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
  padding: 22px 24px 20px;
  color: var(--vp-c-text-1);
}

.sk-maint-modal.is-active {
  border-color: rgba(225, 29, 72, 0.45);
}

.sk-maint-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.sk-maint-modal-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sk-maint-countdown {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.sk-maint-close {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 1px solid var(--sakura-border);
  background: var(--sakura-elevated);
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sk-maint-close:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.sk-maint-title {
  margin: 0 0 8px;
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.35;
  color: var(--vp-c-text-1);
}

.sk-maint-desc {
  margin: 0 0 16px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.sk-maint-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--sakura-elevated);
  border: 1px solid var(--sakura-border);
  margin-bottom: 18px;
}

.sk-maint-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.86rem;
  line-height: 1.5;
}

.sk-maint-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--vp-c-text-3);
}

.sk-maint-value {
  color: var(--vp-c-text-1);
}

.sk-maint-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.sk-maint-ext-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sk-maint-btn-outline,
.sk-maint-btn-ghost,
.sk-maint-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 700;
  padding: 8px 14px;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.sk-maint-btn-outline {
  border: 1px solid var(--sakura-border-strong);
  background: var(--sakura-elevated);
  color: var(--vp-c-brand-1);
}

.sk-maint-btn-outline:hover {
  background: var(--vp-c-brand-soft);
}

.sk-maint-btn-ghost {
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
}

.sk-maint-btn-ghost:hover {
  background: var(--sakura-elevated);
  color: var(--vp-c-text-1);
}

.sk-maint-btn-primary {
  border: none;
  background: var(--vp-c-brand-1);
  color: #ffffff;
  padding: 8px 18px;
}

.dark .sk-maint-btn-primary {
  color: #1f141c;
}

.sk-maint-btn-primary:hover {
  background: var(--vp-c-brand-2);
}

@media (max-width: 640px) {
  .sk-maint-banner-inner {
    justify-content: flex-start;
    padding: 7px 12px;
    font-size: 0.78rem;
  }

  .sk-maint-modal {
    padding: 18px 16px 16px;
  }

  .sk-maint-footer {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .sk-maint-ext-links {
    justify-content: space-between;
  }

  .sk-maint-btn-primary {
    width: 100%;
  }
}
</style>
