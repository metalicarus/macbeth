<script setup lang="ts">
import type { Editor } from '@tiptap/core';
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { replaceAll, replaceCurrent, selectCurrentMatch, setSearch, stepMatch, type FindState } from '../editor/find';

/** Barra de localizar e substituir. O PlayEditor a abre por `start` (Ctrl+F e Ctrl+H). */
const props = defineProps<{ editor: Editor; state: FindState | null }>();
const { t } = useI18n();

const open = ref(false);
const replacing = ref(false);
const query = ref('');
const replacement = ref('');
const exact = ref(false);
/** Resultado do último "Substituir tudo". */
const result = shallowRef<{ replaced: number; names: number } | null>(null);
/** A última ação aqui foi substituir: Ctrl+Z desfaz a troca na peça, e não a digitação no campo. */
const undoable = ref(false);

const queryInput = ref<HTMLInputElement>();
const replaceInput = ref<HTMLInputElement>();

const total = computed(() => props.state?.matches.length ?? 0);
const onName = computed(() => props.state?.matches[props.state.current]?.isName ?? false);
const hasReplaceable = computed(() => props.state?.matches.some((m) => !m.isName) ?? false);

const count = computed(() => {
  if (!query.value) return '';
  return total.value ? t('find.count', { current: props.state!.current + 1, total: total.value }) : t('find.none');
});

const message = computed(() => {
  if (result.value) {
    const { replaced, names } = result.value;
    return [t('find.replaced', replaced), names ? t('find.namesKept', names) : ''].filter(Boolean).join(' ');
  }
  return onName.value ? t('find.nameHint') : '';
});

/** Rola até o achado atual só se ele estiver fora da vista (a margem está no CSS). */
async function reveal() {
  await nextTick();
  props.editor.view.dom.querySelector('.find-current')?.scrollIntoView?.({ block: 'nearest' });
}

function search() {
  setSearch(props.editor.view, open.value ? query.value : '', exact.value);
  if (open.value) void reveal();
}

watch([query, exact], () => {
  result.value = null;
  undoable.value = false;
  search();
});
watch(replacement, () => (undoable.value = false));

function step(direction: 1 | -1) {
  result.value = null;
  stepMatch(props.editor.view, direction);
  void reveal();
}

function replaceOne() {
  result.value = null;
  if (replaceCurrent(props.editor.view, replacement.value)) undoable.value = true;
  replaceInput.value?.focus();
  void reveal();
}

function replaceEvery() {
  result.value = replaceAll(props.editor.view, replacement.value);
  if (result.value.replaced) undoable.value = true;
  // O botão pode ficar desligado e soltar o foco; no campo, Ctrl+Z continua desfazendo a troca.
  replaceInput.value?.focus();
}

async function start(seed: string, withReplace: boolean) {
  const wasOpen = open.value;
  open.value = true;
  replacing.value = withReplace || (wasOpen && replacing.value);
  if (seed) query.value = seed;
  // Reaberta com a mesma busca, nada muda no campo, mas os destaques precisam voltar.
  if (!wasOpen) search();
  await nextTick();
  // Já com o que procurar, Ctrl+H vai direto ao texto novo.
  const input = withReplace && query.value ? replaceInput.value : queryInput.value;
  input?.focus();
  input?.select();
}

function close() {
  selectCurrentMatch(props.editor.view);
  open.value = false;
  result.value = null;
  undoable.value = false;
  search();
  props.editor.view.focus();
}

function onKeydown(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    event.stopPropagation();
    close();
  } else if ((event.ctrlKey || event.metaKey) && !event.altKey && undoable.value && (key === 'z' || key === 'y')) {
    if (key === 'y' || event.shiftKey) props.editor.commands.redo();
    else props.editor.commands.undo();
    result.value = null;
  } else {
    return;
  }
  event.preventDefault();
}

defineExpose({ start, step, isOpen: open });
</script>

<template>
  <div v-if="open" class="find" role="search" :aria-label="t('find.label')" @keydown="onKeydown">
    <div class="row">
      <input
        ref="queryInput"
        v-model="query"
        type="text"
        spellcheck="false"
        :placeholder="t('find.query')"
        :aria-label="t('find.query')"
        @keydown.enter.prevent="step($event.shiftKey ? -1 : 1)"
      />
      <span class="count" :class="{ none: query && !total }" role="status">{{ count }}</span>
      <button type="button" class="icon" :disabled="!total" :aria-label="t('find.previous')" :title="`${t('find.previous')} (Shift+Enter)`" @click="step(-1)">
        ↑
      </button>
      <button type="button" class="icon" :disabled="!total" :aria-label="t('find.next')" :title="`${t('find.next')} (Enter)`" @click="step(1)">
        ↓
      </button>
      <button type="button" class="icon exact" :aria-pressed="exact" :aria-label="t('find.exact')" :title="t('find.exact')" @click="exact = !exact">
        Áa
      </button>
      <button type="button" class="toggle" :aria-pressed="replacing" @click="replacing = !replacing">{{ t('find.replace') }}</button>
      <button type="button" class="icon" :aria-label="t('find.close')" :title="`${t('find.close')} (Esc)`" @click="close">×</button>
    </div>
    <div v-if="replacing" class="row">
      <input
        ref="replaceInput"
        v-model="replacement"
        type="text"
        spellcheck="false"
        :placeholder="t('find.replacement')"
        :aria-label="t('find.replacement')"
        @keydown.enter.prevent="replaceOne"
      />
      <button type="button" :disabled="!total || onName" @click="replaceOne">{{ t('find.replaceOne') }}</button>
      <button type="button" :disabled="!hasReplaceable" @click="replaceEvery">{{ t('find.replaceAll') }}</button>
    </div>
    <p v-if="replacing && message" class="message" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.find {
  display: grid;
  /* O campo encolhe em janela estreita, em vez de empurrar os botões para fora. */
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  padding: 8px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--pane);
  color: var(--ink);
  box-shadow: 0 8px 20px -14px rgb(0 0 0 / 45%);
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
}

input {
  flex: 1;
  min-width: 0;
  padding: 5px 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--page);
  color: var(--ink);
  font: 400 13px/1.3 var(--font-ui);
}

button {
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--page);
  white-space: nowrap;
}

button:disabled {
  opacity: 0.5;
  cursor: default;
}

button[aria-pressed='true'] {
  background: var(--accent-soft);
  border-color: var(--accent);
}

.icon {
  min-width: 28px;
  padding-inline: 6px;
}

.count {
  color: var(--muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.count.none {
  color: var(--cut);
}

.message {
  margin: 0;
  color: var(--muted);
}
</style>
