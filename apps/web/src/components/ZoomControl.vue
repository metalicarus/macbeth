<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { keyLabel } from '../shortcuts';
import { stepZoom, ZOOM_MAX, ZOOM_MIN } from '../zoom';

/** "− 100% +": diminui, volta a 100% (clicando no número) e aumenta. */
const zoom = defineModel<number>({ required: true });
const { t } = useI18n();
const mod = keyLabel('Mod');
</script>

<template>
  <div class="zoom" role="group" :aria-label="t('zoom.label')">
    <!-- mousedown.prevent mantém o cursor no texto ao clicar. -->
    <button
      type="button"
      :disabled="zoom <= ZOOM_MIN"
      :aria-label="t('zoom.out')"
      :title="`${t('zoom.out')} (${mod}+−)`"
      @mousedown.prevent
      @click="zoom = stepZoom(zoom, -1)"
    >
      −
    </button>
    <button type="button" class="value" :title="`${t('zoom.reset')} (${mod}+0)`" @mousedown.prevent @click="zoom = 1">
      {{ Math.round(zoom * 100) }}%
    </button>
    <button
      type="button"
      :disabled="zoom >= ZOOM_MAX"
      :aria-label="t('zoom.in')"
      :title="`${t('zoom.in')} (${mod}+=)`"
      @mousedown.prevent
      @click="zoom = stepZoom(zoom, 1)"
    >
      +
    </button>
  </div>
</template>

<style scoped>
.zoom {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--page);
  overflow: hidden;
  /* Dentro de um grid (o painel do ensaio), não estica até a largura toda. */
  justify-self: start;
}

button {
  padding: 4px 8px;
  font-size: 12px;
  color: var(--ink);
  line-height: 1;
}

button:disabled {
  color: var(--muted);
  opacity: 0.5;
}

.value {
  min-width: 46px;
  border-inline: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}
</style>
