<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  text: string
  label?: string
  buttonText?: string
  href?: string
  linkText?: string
  inline?: boolean
}>()

const copied = ref(false)

async function copyText() {
  try {
    await navigator.clipboard.writeText(props.text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = props.text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  window.dispatchEvent(new CustomEvent('sk-toast', { detail: `✅ 已复制：${props.text}` }))
  setTimeout(() => {
    copied.value = false
  }, 1800)
}
</script>

<template>
  <span v-if="inline" class="sk-copy-inline">
    <button type="button" class="sk-copy-btn" @click="copyText">
      {{ copied ? '✅ 已复制' : buttonText || '📋 复制' }}
    </button>
  </span>
  <div v-else class="sk-copy-box">
    <div class="sk-copy-meta">
      <span v-if="label" class="sk-copy-label">{{ label }}</span>
      <code class="sk-copy-code">{{ text }}</code>
    </div>
    <div class="sk-copy-actions">
      <a v-if="href" :href="href" target="_blank" rel="noopener" class="sk-copy-btn sk-copy-link sk-no-ext-icon">
        {{ linkText || '↗ 打开链接' }}
      </a>
      <button type="button" class="sk-copy-btn" @click="copyText">
        {{ copied ? '✅ 已复制' : buttonText || '📋 复制' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.sk-copy-inline {
  display: inline-flex;
  vertical-align: middle;
  margin-left: 6px;
}

.sk-copy-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
  margin: 12px 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--sakura-surface);
  border: 1px solid var(--sakura-border);
  box-shadow: var(--sakura-shadow);
}

.sk-copy-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1 1 240px;
}

.sk-copy-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--vp-c-text-3);
}

.sk-copy-code {
  font-size: 0.88rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: transparent !important;
  padding: 0 !important;
  color: var(--vp-c-brand-1) !important;
}

.sk-copy-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.sk-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  border: 1px solid var(--sakura-border-strong);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  cursor: pointer;
  text-decoration: none !important;
  transition: all 0.16s ease;
  white-space: nowrap;
}

.sk-copy-btn:hover {
  background: var(--vp-c-brand-1);
  color: #ffffff;
}

.dark .sk-copy-btn:hover {
  color: #1f141c;
}

.sk-copy-link {
  background: var(--sakura-elevated);
  color: var(--vp-c-text-1);
  border-color: var(--sakura-border);
}

.sk-copy-link:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  border-color: var(--sakura-border-strong);
}

@media (max-width: 640px) {
  .sk-copy-box {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    padding: 12px;
  }

  .sk-copy-meta {
    flex: none;
    width: 100%;
  }

  .sk-copy-actions {
    width: 100%;
  }

  .sk-copy-btn {
    flex: 1 1 auto;
  }
}
</style>
