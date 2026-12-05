<script setup lang="ts">
defineProps<{
  src: string
  alt: string
  caption: string
}>()
</script>

<template>
  <figure class="sk-figure">
    <img :src="src" :alt="alt" :data-caption="caption" loading="lazy" decoding="async" class="sk-zoomable" />
    <figcaption>
      <span>{{ caption }}</span>
      <span class="sk-zoom-hint">🔍 点击放大</span>
    </figcaption>
  </figure>
</template>
