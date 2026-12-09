<script setup lang="ts">
import { currentRevision, nextRevisionColor } from '@macbeth/core';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { confirmDialog } from '../files/dialogs';
import { revisionColorName, revisionLabel } from '../revisions';
import { usePlayStore } from '../stores/play';

const { t } = useI18n();
const store = usePlayStore();

/** Da mais recente para a primeira. */
const revisions = computed(() => [...(store.play.revisions ?? [])].reverse());
const next = computed(() => revisionColorName(nextRevisionColor(store.play)));

/** Só a revisão atual pode ser excluída; antes, a pessoa confirma o que acontece. */
async function remove() {
  const revisions = store.play.revisions ?? [];
  const current = revisions.at(-1);
  if (!current) return;
  const previous = revisions.at(-2);
  const after = previous ? t('revisions.afterPrevious', { color: revisionColorName(previous.color) }) : t('revisions.afterNone');
  if (!(await confirmDialog(t('revisions.confirmDelete', { color: revisionColorName(current.color), after })))) return;
  store.deleteRevision();
}

/** Com uma revisão em andamento, confirma: as marcas dela saem do texto. */
async function start() {
  if (currentRevision(store.play) && !(await confirmDialog(t('revisions.confirmStart', { color: next.value })))) return;
  store.startRevision();
}
</script>

<template>
  <details class="revisions" :open="revisions.length > 0">
    <summary>
      <h4>{{ t('revisions.title') }}</h4>
      <small>{{ revisions.length }}</small>
    </summary>
    <p class="hint">{{ t('revisions.hint') }}</p>

    <ol v-if="revisions.length">
      <li v-for="(revision, i) in revisions" :key="revisions.length - i" :class="{ current: i === 0 }">
        <span class="swatch" :style="{ '--swatch': `var(--rev-${revision.color}, 128 128 128)` }" />
        <span>{{ revisionLabel(revision) }}</span>
        <small v-if="i === 0">{{ t('revisions.current') }}</small>
        <button
          v-if="i === 0"
          type="button"
          class="remove"
          :aria-label="t('revisions.deleteLabel', { color: revisionColorName(revision.color) })"
          :title="t('revisions.deleteLabel', { color: revisionColorName(revision.color) })"
          @click="remove"
        >
          ×
        </button>
      </li>
    </ol>
    <p v-else class="hint">{{ t('revisions.none') }}</p>

    <button type="button" class="start" @click="start">{{ t('revisions.start', { color: next }) }}</button>
  </details>
</template>

<style scoped>
/* Sem grid no <details>: o WebKit do desktop não o aceita. */
.revisions[open] > summary {
  margin-bottom: 10px;
}

summary {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

summary::before {
  content: '▸';
  font-size: 10px;
  color: var(--muted);
}

.revisions[open] > summary::before {
  content: '▾';
}

h4 {
  margin: 0;
  font: 600 11px/1 var(--font-label);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

summary small {
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--muted);
}

ol {
  list-style: none;
  margin: 0 0 10px;
  padding: 0;
  display: grid;
  gap: 4px;
  font-size: 12px;
  color: var(--muted);
}

li {
  display: flex;
  align-items: center;
  gap: 6px;
}

li.current {
  color: var(--ink);
  font-weight: 600;
}

li small {
  margin-left: auto;
  font-weight: 400;
  color: var(--muted);
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgb(var(--swatch));
  flex: none;
}

.remove {
  color: var(--muted);
  font-size: 14px;
  line-height: 1;
  padding: 0 3px;
}

.remove:hover {
  color: var(--cut);
}

.start {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--line);
  font-size: 12px;
  color: var(--ink);
}
</style>
