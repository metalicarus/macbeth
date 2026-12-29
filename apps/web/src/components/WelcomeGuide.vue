<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

/*
 * Guia de boas-vindas: balões que apontam as partes principais da tela, um
 * de cada vez. Cada parte é marcada no HTML com `data-guide="<nome>"`; o
 * resto da tela escurece em volta dela.
 */

const open = defineModel<boolean>('open', { required: true });
/** A peça aberta é a de exemplo: o primeiro balão a apresenta. */
defineProps<{ example: boolean }>();
const { t } = useI18n();

const STEPS = ['editor', 'modes', 'panel', 'export', 'help'] as const;
const step = ref(0);
const target = ref<DOMRect | null>(null);
const bubble = ref<HTMLElement>();
const bubbleStyle = ref<Record<string, string>>({});

const name = computed(() => STEPS[step.value]!);
const last = computed(() => step.value === STEPS.length - 1);

const PAD = 6;
const GAP = 12;

/** Mede a parte apontada e põe o balão embaixo dela (ou em cima, se não couber). */
async function place() {
  const element = document.querySelector(`[data-guide="${name.value}"]`);
  const measured = element?.getBoundingClientRect();
  // Em janela estreita, a barra do alto passa da tela: o que ficou de fora não é apontado.
  const visible = measured && measured.width > 0 && measured.left >= 0 && measured.right <= window.innerWidth;
  target.value = visible ? measured : null;
  await nextTick();
  const box = bubble.value?.getBoundingClientRect();
  if (!box) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const rect = target.value;
  // Parte escondida ou fora da tela: balão no meio, com a tela toda escurecida.
  if (!rect) {
    bubbleStyle.value = { left: `${(width - box.width) / 2}px`, top: `${(height - box.height) / 2}px` };
    return;
  }
  // A área de texto ocupa quase a tela toda: o balão fica por cima dela, no alto.
  const below = rect.bottom + PAD + GAP;
  const above = rect.top - PAD - GAP - box.height;
  const top = below + box.height <= height ? below : above >= 0 ? above : Math.max(GAP, rect.top + GAP);
  const left = Math.min(Math.max(GAP, rect.left + rect.width / 2 - box.width / 2), width - box.width - GAP);
  bubbleStyle.value = { left: `${left}px`, top: `${top}px` };
}

/**
 * O escurecido em volta da parte apontada: quatro faixas (em cima, embaixo,
 * à esquerda e à direita do recorte), limitadas à janela.
 */
const shades = computed(() => {
  const rect = target.value;
  if (!rect) return [{ left: '0', top: '0', right: '0', bottom: '0' }];
  const left = Math.max(0, rect.left - PAD);
  const top = Math.max(0, rect.top - PAD);
  const right = Math.min(window.innerWidth, rect.right + PAD);
  const bottom = Math.min(window.innerHeight, rect.bottom + PAD);
  const px = (n: number) => `${n}px`;
  return [
    { left: '0', top: '0', right: '0', height: px(top) },
    { left: '0', top: px(bottom), right: '0', bottom: '0' },
    { left: '0', top: px(top), width: px(left), height: px(bottom - top) },
    { left: px(right), top: px(top), right: '0', height: px(bottom - top) },
  ];
});

function close() {
  open.value = false;
}

function go(delta: number) {
  const next = step.value + delta;
  if (next >= STEPS.length) close();
  else if (next >= 0) step.value = next;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close();
  else if (event.key === 'ArrowRight') go(1);
  else if (event.key === 'ArrowLeft') go(-1);
  else return;
  event.preventDefault();
}

const onResize = () => void place();

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      step.value = 0;
      void place();
      window.addEventListener('resize', onResize);
      window.addEventListener('keydown', onKeydown);
    } else {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeydown);
    }
  },
  { immediate: true },
);
watch(step, () => void place());

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div v-if="open" class="guide" role="dialog" aria-modal="true" :aria-label="t('guide.label')">
    <div v-for="(shade, i) in shades" :key="i" class="shade" :style="shade" />
    <div ref="bubble" class="bubble" :style="bubbleStyle">
      <small class="progress">{{ t('guide.progress', { step: step + 1, total: STEPS.length }) }}</small>
      <h3>{{ t(`guide.steps.${name}.title`) }}</h3>
      <p>
        <template v-if="example && name === 'editor'">{{ t('guide.example') }}{{ ' ' }}</template>
        {{ t(`guide.steps.${name}.text`) }}
      </p>
      <div class="actions">
        <button v-if="!last" type="button" class="skip" @click="close">{{ t('guide.skip') }}</button>
        <span class="spacer" />
        <button v-if="step > 0" type="button" @click="go(-1)">{{ t('guide.back') }}</button>
        <button type="button" class="primary" @click="go(1)">{{ last ? t('guide.done') : t('guide.next') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.guide {
  position: fixed;
  inset: 0;
  z-index: 50;
}

/* A parte apontada fica clara; o resto da tela escurece. */
.shade {
  position: fixed;
  background: rgb(0 0 0 / 45%);
}

.bubble {
  position: fixed;
  width: min(340px, calc(100vw - 24px));
  padding: 16px 18px 14px;
  border-radius: 10px;
  background: var(--page);
  color: var(--ink);
  border: 1px solid var(--line);
  box-shadow: 0 12px 32px -12px rgb(0 0 0 / 45%);
}

.progress {
  color: var(--muted);
  font-size: 11px;
}

h3 {
  margin: 4px 0 6px;
  font: 400 18px/1.25 var(--font-display);
}

p {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.5;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spacer {
  flex: 1;
}

.actions button {
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid var(--line);
  font-size: 12px;
  color: var(--ink);
}

.actions .skip {
  border-color: transparent;
  color: var(--muted);
  padding-left: 0;
}

.actions .primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}
</style>
