<script setup lang="ts">
/*
 * Troca de língua que leva à mesma página na outra língua: as páginas do
 * manual se acham pela parte (frontmatter "part"), não pelo endereço.
 */
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { stringsFor } from '../i18n';

const { localeIndex, frontmatter } = useData();

const LOCALES = [
  { key: 'root', short: 'PT', lang: 'pt-BR', name: 'Português' },
  { key: 'en', short: 'EN', lang: 'en', name: 'English' },
  { key: 'es', short: 'ES', lang: 'es', name: 'Español' },
];

function linkFor(key: string): string {
  const s = stringsFor(key);
  const part = frontmatter.value.part;
  if (part) return s.program.find((p) => p.part === part)?.link ?? s.home;
  if (frontmatter.value.programa) return `${s.home}manual/`;
  return s.home;
}

const options = computed(() =>
  LOCALES.map((l) => ({ ...l, href: withBase(linkFor(l.key)), current: l.key === localeIndex.value })),
);
</script>

<template>
  <ul class="lingua rotulo">
    <li v-for="o in options" :key="o.key">
      <a :href="o.href" :hreflang="o.lang" :lang="o.lang" :title="o.name" :aria-current="o.current ? 'true' : undefined">{{ o.short }}</a>
    </li>
  </ul>
</template>

<style scoped>
.lingua {
  display: flex;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.lingua a {
  display: block;
  padding: 6px 7px;
  text-decoration: none;
  color: var(--muted);
}

.lingua a:hover {
  color: var(--ink);
}

.lingua a[aria-current] {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 5px;
  text-decoration-thickness: 2px;
}
</style>
