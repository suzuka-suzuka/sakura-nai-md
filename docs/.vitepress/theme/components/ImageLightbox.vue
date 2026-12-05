<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()

const open = ref(false)
const images = ref<{ src: string; alt: string; caption: string }[]>([])
const currentIndex = ref(0)
const hideImages = ref(false)
const pageHasImages = ref(false)

const toastVisible = ref(false)
const toastText = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

function enhanceMobileTables() {
  if (typeof document === 'undefined') return
  const tables = Array.from(document.querySelectorAll<HTMLTableElement>('.vp-doc table'))
  for (const table of tables) {
    const headers = Array.from(table.querySelectorAll('thead th')).map((th) =>
      (th.textContent || '').trim()
    )
    if (!headers.length) continue
    table.classList.add('sk-mobile-cards')
    const rows = Array.from(table.querySelectorAll('tbody tr'))
    for (const row of rows) {
      const cells = Array.from(row.querySelectorAll('td'))
      cells.forEach((td, idx) => {
        const fullLabel = headers[idx] || ''
        const shortLabel = fullLabel.replace(/（[^）]{6,}）/g, '').trim() || fullLabel
        td.setAttribute('data-label', shortLabel)
        if (idx > 0 && !td.querySelector(':scope > .sk-td-val')) {
          const wrapper = document.createElement('div')
          wrapper.className = 'sk-td-val'
          while (td.firstChild) {
            wrapper.appendChild(td.firstChild)
          }
          td.appendChild(wrapper)
        }
        const valLen = (td.textContent || '').trim().length
        if (idx > 0 && (shortLabel.length > 8 || valLen > 16)) {
          td.classList.add('sk-td-stack')
        } else {
          td.classList.remove('sk-td-stack')
        }
      })
    }
  }
}

function refreshPageEnhancements() {
  if (typeof document === 'undefined') return
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.sk-figure img.sk-zoomable'))
  pageHasImages.value = imgs.length > 0
  enhanceMobileTables()
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target || target.tagName !== 'IMG' || !target.classList.contains('sk-zoomable')) return
  const allImgs = Array.from(document.querySelectorAll<HTMLImageElement>('.sk-figure img.sk-zoomable'))
  if (!allImgs.length) return
  images.value = allImgs.map((img) => ({
    src: img.currentSrc || img.src,
    alt: img.alt,
    caption: img.dataset.caption || img.alt || '',
  }))
  const idx = allImgs.indexOf(target as HTMLImageElement)
  currentIndex.value = idx >= 0 ? idx : 0
  open.value = true
}

function close() {
  open.value = false
}

function prev() {
  if (!images.value.length) return
  currentIndex.value = (currentIndex.value - 1 + images.value.length) % images.value.length
}

function next() {
  if (!images.value.length) return
  currentIndex.value = (currentIndex.value + 1) % images.value.length
}

function handleKeydown(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}

function toggleHideImages() {
  hideImages.value = !hideImages.value
  document.body.classList.toggle('sk-hide-images', hideImages.value)
}

function onToast(e: Event) {
  const detail = (e as CustomEvent<string>).detail
  if (!detail) return
  toastText.value = detail
  toastVisible.value = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastVisible.value = false
  }, 2000)
}

watch(
  () => route.path,
  async () => {
    open.value = false
    await nextTick()
    refreshPageEnhancements()
    setTimeout(refreshPageEnhancements, 120)
  }
)

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('sk-toast', onToast)
  refreshPageEnhancements()
  setTimeout(refreshPageEnhancements, 150)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('sk-toast', onToast)
})
</script>

<template>
  <!-- Floating Hide/Show Images Pill on Pages with Tutorial Figures -->
  <button
    v-if="pageHasImages"
    type="button"
    class="sk-img-toggle-fab"
    :class="{ active: hideImages }"
    @click="toggleHideImages"
  >
    {{ hideImages ? '🖼️ 显示配图' : '📄 极简无图' }}
  </button>

  <!-- Lightbox Modal -->
  <Teleport to="body">
    <div v-if="open && images[currentIndex]" class="sk-lightbox" role="dialog" aria-label="图片放大预览" @click.self="close">
      <div class="sk-lb-top">
        <span class="sk-lb-count">{{ currentIndex + 1 }} / {{ images.length }}</span>
        <button type="button" class="sk-lb-close" @click="close">✕ 关闭 (Esc)</button>
      </div>
      <button v-if="images.length > 1" type="button" class="sk-lb-nav sk-lb-prev" aria-label="上一张" @click="prev">‹</button>
      <div class="sk-lb-body" @click.self="close">
        <img :src="images[currentIndex].src" :alt="images[currentIndex].alt" />
      </div>
      <button v-if="images.length > 1" type="button" class="sk-lb-nav sk-lb-next" aria-label="下一张" @click="next">›</button>
      <div class="sk-lb-caption">{{ images[currentIndex].caption }}</div>
    </div>

    <div class="sk-toast" :class="{ show: toastVisible }">{{ toastText }}</div>
  </Teleport>
</template>

<style scoped>
.sk-img-toggle-fab {
  position: fixed;
  right: 20px;
  bottom: 24px;
  z-index: 60;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  border: 1px solid var(--sakura-border-strong);
  background: var(--sakura-surface);
  color: var(--vp-c-text-1);
  box-shadow: var(--sakura-shadow);
  cursor: pointer;
  transition: all 0.16s ease;
}

.sk-img-toggle-fab:hover,
.sk-img-toggle-fab.active {
  background: var(--vp-c-brand-1);
  color: #ffffff;
  border-color: transparent;
}

.dark .sk-img-toggle-fab:hover,
.dark .sk-img-toggle-fab.active {
  color: #1f141c;
}

.sk-lightbox {
  position: fixed;
  inset: 0;
  z-index: 260;
  background: rgba(14, 10, 18, 0.9);
  backdrop-filter: blur(6px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 64px 54px;
}

.sk-lb-top {
  position: fixed;
  top: 16px;
  left: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 265;
}

.sk-lb-count {
  color: #f6f2f8;
  font-size: 0.88rem;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
}

.sk-lb-close {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.sk-lb-close:hover {
  background: rgba(214, 69, 107, 0.85);
}

.sk-lb-body {
  max-width: 100%;
  max-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sk-lb-body img {
  max-width: 92vw;
  max-height: 78vh;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
}

.sk-lb-nav {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sk-lb-nav:hover {
  background: rgba(214, 69, 107, 0.85);
}

.sk-lb-prev {
  left: 16px;
}

.sk-lb-next {
  right: 16px;
}

.sk-lb-caption {
  position: fixed;
  bottom: 16px;
  left: 20px;
  right: 20px;
  text-align: center;
  color: #f6f2f8;
  font-size: 0.9rem;
}

@media (max-width: 640px) {
  .sk-lightbox {
    padding: 58px 14px 54px;
  }
  .sk-lb-nav {
    width: 36px;
    height: 36px;
    font-size: 1.4rem;
  }
}
</style>
