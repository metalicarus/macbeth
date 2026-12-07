<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui';
import { useI18n } from 'vue-i18n';
import { manualUrl, openLink } from '../links';
import { keyLabel } from '../shortcuts';

const emit = defineEmits<{ shortcuts: []; about: []; guide: []; example: [] }>();
const { t, locale } = useI18n();
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <button type="button" class="help" data-guide="help" :aria-label="t('help.label')" :title="t('help.label')">?</button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="popup-menu" align="end" :side-offset="6">
        <DropdownMenuItem class="popup-menu-item" @select="openLink(manualUrl(locale))">
          <span>{{ t('help.manual') }}</span>
        </DropdownMenuItem>
        <DropdownMenuItem class="popup-menu-item" @select="emit('shortcuts')">
          <span>{{ t('shortcuts.open') }}</span>
          <small>{{ keyLabel('Mod') }}+/ · F1</small>
        </DropdownMenuItem>
        <DropdownMenuItem class="popup-menu-item" @select="emit('guide')">
          <span>{{ t('help.guide') }}</span>
        </DropdownMenuItem>
        <DropdownMenuItem class="popup-menu-item" @select="emit('example')">
          <span>{{ t('help.example') }}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator class="popup-menu-separator" />
        <DropdownMenuItem class="popup-menu-item" @select="emit('about')">
          <span>{{ t('about.open') }}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style scoped>
.help {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid var(--line);
  font: 600 13px/1 var(--font-ui);
  color: var(--muted);
}

.help:hover {
  color: var(--ink);
}
</style>
