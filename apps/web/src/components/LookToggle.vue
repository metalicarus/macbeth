<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { COMPACT_BAR, useMediaQuery } from '../media';
import { usePreferences } from '../stores/preferences';

const { t } = useI18n();
const { look } = storeToRefs(usePreferences());

/** Janela estreita: um botão só, com o visual atual, que alterna para o outro. */
const compact = useMediaQuery(COMPACT_BAR);
const other = computed(() => (look.value === 'papel' ? 'coxia' : 'papel'));

// No modo "single", clicar no item ativo o desmarca; aqui um visual fica sempre escolhido.
function choose(value: unknown) {
  if (value === 'papel' || value === 'coxia') look.value = value;
}
</script>

<template>
  <button
    v-if="compact"
    type="button"
    class="seg seg-item single"
    :aria-label="`${t('look.label')}: ${t(`look.${look}`)}`"
    :title="t('look.switch', { look: t(`look.${other}`) })"
    @click="look = other"
  >
    {{ t(`look.${look}`) }}
  </button>
  <ToggleGroupRoot
    v-else
    class="seg"
    type="single"
    :model-value="look"
    :aria-label="t('look.label')"
    @update:model-value="choose"
  >
    <ToggleGroupItem class="seg-item" value="papel">{{ t('look.papel') }}</ToggleGroupItem>
    <ToggleGroupItem class="seg-item" value="coxia">{{ t('look.coxia') }}</ToggleGroupItem>
  </ToggleGroupRoot>
</template>

<style scoped>
.seg {
  display: flex;
  border: 1px solid var(--line);
  border-radius: 7px;
  overflow: hidden;
}

.seg-item {
  padding: 5px 10px;
  font-size: 12px;
  color: var(--muted);
}

.single {
  white-space: nowrap;
}

.seg-item[data-state='on'] {
  background: var(--accent);
  color: var(--accent-ink);
}
</style>
