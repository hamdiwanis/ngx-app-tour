<script setup lang="ts">
// LiveExample embeds one of the real Angular examples from the playground app,
// so the tour on the page is the library itself, not a recording.
import { computed } from 'vue'
import { useData } from 'vitepress'

const props = withDefaults(defineProps<{ id: string; height?: number }>(), { height: 220 })
const { isDark } = useData()

const origin = import.meta.env.DEV ? 'http://localhost:4300/' : '/ngx-app-tour/demo/'
const src = computed(() => `${origin}#/embed/${props.id}?theme=${isDark.value ? 'dark' : 'light'}`)
const playground = origin
</script>

<template>
  <div class="live-example">
    <div class="head">
      <span class="dot" /> Live example
      <a class="open" :href="playground" target="_blank" rel="noopener">Open the playground ↗</a>
    </div>
    <iframe :src="src" :style="{ height: height + 'px' }" loading="lazy" :title="`Live example: ${id}`" />
  </div>
</template>

<style scoped>
.live-example {
  margin: 20px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
}
.head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  box-shadow: 0 0 0 0 var(--vp-c-brand-1);
  animation: ping 1.8s infinite;
}
.open {
  margin-left: auto;
  font-weight: 500;
  text-decoration: none;
}
iframe {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
}
@keyframes ping {
  70% { box-shadow: 0 0 0 6px transparent; }
}
@media (prefers-reduced-motion: reduce) {
  .dot { animation: none; }
}
</style>
