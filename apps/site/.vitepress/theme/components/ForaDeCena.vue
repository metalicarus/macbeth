<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { stringsFor } from '../i18n';
import LuzDeServico from './LuzDeServico.vue';

const { localeIndex } = useData();
const s = computed(() => stringsFor(localeIndex.value));
</script>

<template>
  <main class="coxia fora">
    <LuzDeServico class="luz" />
    <p class="rotulo">404</p>
    <h1>{{ s.manual.notFound }}</h1>
    <p class="rubrica">({{ s.manual.notFoundText }})</p>
    <a :href="withBase(s.home)">{{ s.manual.backToStage }} →</a>
  </main>
</template>

<style scoped>
.fora {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  min-height: 100vh;
  padding: 40px 16px;
  text-align: center;
  background: radial-gradient(ellipse at 50% 30%, rgb(242 169 59 / 10%), transparent 60%), var(--desk);
  color: var(--ink);
}

.luz {
  height: 260px;
  width: auto;
  margin-bottom: 16px;
}

.rotulo {
  margin: 0;
  color: var(--accent);
}

h1 {
  margin: 0;
  font: 400 clamp(2rem, 5vw, 3.2rem) / 1.1 var(--font-display);
}

.rubrica {
  margin: 0 0 16px;
  font-style: italic;
  color: var(--muted);
}

a {
  font: 500 1rem/1 var(--font-label);
  color: var(--accent);
}
</style>
