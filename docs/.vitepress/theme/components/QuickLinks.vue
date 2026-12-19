<script setup lang="ts">
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  window.dispatchEvent(new CustomEvent('sk-toast', { detail: `✅ 已复制：${text}` }))
}
</script>

<template>
  <div class="sk-home-section">
    <div class="sk-home-container">
      <div class="sk-onboard-banner">
      <div class="sk-onboard-head">
        <span class="sk-onboard-title">⚡ 刚买到 <code>CDK-</code> 兑换码？按这 2 步 1 分钟开用</span>
        <span class="sk-badge sk-badge-red">重要：CDK- 不能直接填进软件，须先兑换成 skr_ 密钥！</span>
      </div>
      <div class="sk-onboard-steps">
        <div class="sk-step-card sk-step-primary">
          <div>
            <div class="sk-step-kicker">第一步（必做）· 把 CDK- 兑换码换成 skr_ 密钥</div>
            <p>
              打开 <a href="https://redeem.tenshimomone.com/" target="_blank" rel="noopener">密钥兑换页 ↗</a>，粘贴买到的
              <code>CDK-</code> 兑换码并设置 <strong>找回口令</strong> 后点击「兑换」，即可复制或下载保存 <code>skr_</code> 密钥（本机自动留存，丢了也可随时凭兑换码 + 口令在兑换页自助找回并查余额）。
            </p>
          </div>
          <div class="sk-step-actions">
            <a href="https://redeem.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill sk-pill-primary">🔑 立即去兑换页换密钥 ↗</a>
            <a href="/guide/plans" class="sk-pill">📋 套餐权益一览</a>
            <a href="/guide/redeem" class="sk-pill">📖 兑换教程</a>
            <a href="/errors/" class="sk-pill">🔧 遇到报错点这里</a>
          </div>
        </div>

        <div class="sk-step-card">
          <div>
            <div class="sk-step-kicker">第二步（按需选 1 种）· 拿到 skr_ 密钥后直接接入</div>
            <p>
              <strong>最省心免安装：</strong>直接打开星绘<strong>画图 / 写作网页</strong>粘贴 <code>skr_</code> 密钥开用；使用桌面客户端、酒馆配图或酒馆小说，直接点下方对应工具跳转教程（绘图与小说密钥不可混用）。
            </p>
          </div>
          <div class="sk-step-actions">
            <a href="https://nai.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill sk-pill-green">🎨 打开网页画图 ↗</a>
            <a href="https://writer.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill sk-pill-green">✍️ 打开网页写小说 ↗</a>
            <a href="/drawing/web" class="sk-pill">🌐 画图网页教程</a>
            <a href="/novel/web" class="sk-pill">📖 写作网页教程</a>
            <a href="/drawing/esora" class="sk-pill">✨ Esora 客户端 (Win/安卓)</a>
            <a href="/drawing/aaalice" class="sk-pill">💻 Aaalice 客户端</a>
            <a href="/drawing/anr" class="sk-pill">🧰 ANR 批量工作台</a>
            <a href="/drawing/sillytavern" class="sk-pill">🍺 酒馆配图</a>
            <a href="/novel/" class="sk-pill">📚 小说全部接入</a>
            <a href="/drawing/other" class="sk-pill">🔌 其他客户端</a>
          </div>
        </div>
      </div>
      <div class="sk-net-notice">
        <span>🌐 <strong>网络环境建议：</strong>使用本站服务（兑换页、画图/写作网页、客户端及酒馆/小说接口）<strong>最好配备并开启稳定的「魔法 / 梯子（科学上网）」</strong>，否则可能会出现生图慢、连接超时或无法连接的情况。</span>
      </div>
    </div>

    <div class="sk-quick-grid">
      <div class="sk-quick-card">
        <div class="sk-quick-top">
          <span>① 密钥兑换页</span>
          <span class="sk-badge sk-badge-sakura">第一步必去</span>
        </div>
        <div class="sk-quick-val">https://redeem.tenshimomone.com/</div>
        <div class="sk-quick-btns">
          <a href="https://redeem.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill">↗ 打开兑换页</a>
          <button type="button" class="sk-pill" @click="copy('https://redeem.tenshimomone.com/')">📋 复制</button>
        </div>
      </div>

      <div class="sk-quick-card">
        <div class="sk-quick-top">
          <span>② 网页在线使用</span>
          <span class="sk-badge sk-badge-green">免安装即用</span>
        </div>
        <div class="sk-quick-val">画图：nai.tenshimomone.com<br />写作：writer.tenshimomone.com</div>
        <div class="sk-quick-btns">
          <a href="https://nai.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill">🎨 画图网页 ↗</a>
          <a href="https://writer.tenshimomone.com/" target="_blank" rel="noopener" class="sk-pill">✍️ 写作网页 ↗</a>
        </div>
      </div>

      <div class="sk-quick-card">
        <div class="sk-quick-top">
          <span>③ 接口地址 (Base URL)</span>
          <span class="sk-badge sk-badge-amber">客户端/酒馆必填</span>
        </div>
        <div class="sk-quick-val">https://relay.tenshimomone.com/</div>
        <div class="sk-quick-btns">
          <button type="button" class="sk-pill" @click="copy('https://relay.tenshimomone.com/')">📋 复制绘图根地址</button>
          <button type="button" class="sk-pill" @click="copy('https://relay.tenshimomone.com/v1')">📋 复制小说 /v1</button>
        </div>
      </div>

      <div class="sk-quick-card">
        <div class="sk-quick-top">
          <span>④ API Key / Token 规范</span>
          <span class="sk-badge sk-badge-red">勿加 Bearer</span>
        </div>
        <div class="sk-quick-val">只填 <code>skr_</code> 开头完整密钥</div>
        <div class="sk-quick-note">绘图密钥与小说密钥分别鉴权，不可互用；请勿手动加 <code>Bearer </code> 前缀。</div>
      </div>
    </div>

    <div class="sk-section-divider">
      <span>📚 完整文档专区（按需查阅）</span>
    </div>
    </div>
  </div>
</template>

<style scoped>
.sk-home-section {
  position: relative;
  padding: 0 24px;
  margin-bottom: 24px;
}

@media (min-width: 640px) {
  .sk-home-section {
    padding: 0 48px;
  }
}

@media (min-width: 960px) {
  .sk-home-section {
    padding: 0 64px;
  }
}

.sk-home-container {
  margin: 0 auto;
  max-width: 1152px;
}

.sk-onboard-banner {
  background: var(--sakura-surface);
  border: 1.5px solid var(--sakura-border-strong);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: var(--sakura-shadow);
  margin-bottom: 14px;
}

.sk-onboard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.sk-onboard-title {
  font-size: 1rem;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.sk-onboard-steps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 768px) {
  .sk-onboard-steps {
    grid-template-columns: 1fr;
  }
}

.sk-step-card {
  background: var(--sakura-elevated);
  border: 1px solid var(--sakura-border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

.sk-step-primary {
  border: 1.5px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.sk-step-kicker {
  font-size: 0.9rem;
  font-weight: 800;
  color: var(--vp-c-brand-1);
  margin-bottom: 6px;
}

.sk-step-card p {
  margin: 0;
  font-size: 0.89rem;
  line-height: 1.62;
  color: var(--vp-c-text-1);
}

.sk-step-card a {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.sk-step-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.sk-net-notice {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--sakura-amber-soft, rgba(245, 158, 11, 0.1));
  border: 1px solid var(--sakura-border-strong);
  font-size: 0.85rem;
  line-height: 1.55;
  color: var(--vp-c-text-1);
}

.sk-quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1024px) {
  .sk-quick-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .sk-quick-grid {
    grid-template-columns: 1fr;
  }
}

.sk-quick-card {
  background: var(--sakura-surface);
  border: 1px solid var(--sakura-border);
  border-radius: 14px;
  padding: 13px 15px;
  box-shadow: var(--sakura-shadow);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

.sk-quick-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.sk-quick-val {
  font-family: var(--vp-font-family-mono);
  font-size: 0.83rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  word-break: break-all;
}

.sk-quick-note {
  font-size: 0.79rem;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}

.sk-quick-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sk-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  border: 1px solid var(--sakura-border-strong);
  background: var(--sakura-surface);
  color: var(--vp-c-brand-1);
  cursor: pointer;
  text-decoration: none !important;
  transition: all 0.16s ease;
}

.sk-pill:hover {
  background: var(--vp-c-brand-1);
  color: #ffffff !important;
}

.dark .sk-pill:hover {
  color: #1f141c !important;
}

.sk-pill-primary {
  background: var(--vp-c-brand-1);
  color: #ffffff !important;
  border-color: transparent;
}

.dark .sk-pill-primary {
  color: #1f141c !important;
}

.sk-pill-green {
  background: var(--sakura-green);
  color: #ffffff !important;
  border-color: transparent;
}

.dark .sk-pill-green {
  color: #10241b !important;
}

.sk-section-divider {
  margin-top: 26px;
  margin-bottom: 4px;
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--vp-c-text-2);
  display: flex;
  align-items: center;
  gap: 10px;
}

.sk-section-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--sakura-border);
}
</style>
