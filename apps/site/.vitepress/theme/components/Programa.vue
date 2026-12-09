<script setup lang="ts">
/*
 * O sumário do manual como o programa da peça: cada parte numa linha, com o
 * número da folha no fim do pontilhado. A parte aberta ganha a fita em T.
 */
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { PART_COLORS, stringsFor } from '../i18n';
import Fita from './Fita.vue';

defineProps<{ grande?: boolean }>();

const { localeIndex, frontmatter } = useData();
const s = computed(() => stringsFor(localeIndex.value));
</script>

<template>
  <nav class="programa" :class="{ grande }" :aria-label="s.manual.program">
    <p class="rotulo cabeca">{{ s.manual.program }}</p>
    <p class="sub">{{ s.manual.programIntro }}</p>
    <ol>
      <li
        v-for="(entry, i) in s.program"
        :key="entry.part"
        :class="{ atual: frontmatter.part === entry.part }"
        :style="{ '--cor': PART_COLORS[entry.part] }"
      >
        <Fita v-if="frontmatter.part === entry.part" class="marca" forma="t" :cor="PART_COLORS[entry.part]" />
        <a :href="withBase(entry.link)" :aria-current="frontmatter.part === entry.part ? 'page' : undefined">
          <span class="rotulo numeral">{{ entry.numeral }}</span>
          <span class="nome">{{ entry.title }}</span>
          <span class="pontos" aria-hidden="true" />
          <span class="folha">{{ i + 1 }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.programa {
  font-family: var(--font-display);
}

.cabeca {
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 3px double var(--ink);
  text-align: center;
  font-size: 0.86rem;
  letter-spacing: 0.4em;
}

.sub {
  margin: 10px 0 20px;
  text-align: center;
  font: italic 400 0.85rem/1.4 var(--font-script);
  color: var(--muted);
}

ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  position: relative;
}

.marca {
  position: absolute;
  left: -30px;
  top: 6px;
  --fita-w: 22px;
  --fita-h: 6px;
}

a {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas:
    'numeral numeral numeral'
    'nome pontos folha';
  align-items: baseline;
  column-gap: 8px;
  padding: 9px 0;
  text-decoration: none;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
}

a:hover .nome {
  color: var(--accent);
}

.numeral {
  grid-area: numeral;
  font-size: 0.62rem;
  color: var(--cor);
}

.nome {
  grid-area: nome;
  font-size: 1.08rem;
  line-height: 1.2;
}

.pontos {
  grid-area: pontos;
  border-bottom: 1px dotted var(--muted);
  transform: translateY(-4px);
  opacity: 0.6;
}

.folha {
  grid-area: folha;
  font: 400 0.85rem/1 var(--font-script);
  color: var(--muted);
}

.atual a {
  background: linear-gradient(90deg, color-mix(in srgb, var(--cor) 12%, transparent), transparent 80%);
}

.atual .nome {
  color: var(--ink);
}

/* Na capa do manual, o programa em tamanho de cartaz. */
.grande .cabeca {
  font-size: 1rem;
}

.grande .sub {
  font-size: 1rem;
  margin-bottom: 30px;
}

.grande a {
  padding: 18px 0;
}

.grande .numeral {
  font-size: 0.74rem;
}

.grande .nome {
  font-size: clamp(1.5rem, 3.4vw, 2.2rem);
}

.grande .folha {
  font-size: 1.1rem;
}
</style>
