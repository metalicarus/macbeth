<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AboutDialog from './components/AboutDialog.vue';
import FileActions from './components/FileActions.vue';
import HelpMenu from './components/HelpMenu.vue';
import LanguageMenu from './components/LanguageMenu.vue';
import LookToggle from './components/LookToggle.vue';
import ModeTabs from './components/ModeTabs.vue';
import NoticeBar from './components/NoticeBar.vue';
import OutlinePane from './components/OutlinePane.vue';
import PlayEditor from './components/PlayEditor.vue';
import PlayPanel from './components/PlayPanel.vue';
import RehearseView from './components/RehearseView.vue';
import ShortcutsDialog from './components/ShortcutsDialog.vue';
import StructureView from './components/StructureView.vue';
import WelcomeGuide from './components/WelcomeGuide.vue';
import { guardUnsavedClose } from './files/close-guard';
import { alertDialog, confirmDialog } from './files/dialogs';
import { useLayout } from './stores/layout';
import { useNavigation } from './stores/navigation';
import { usePlayStore } from './stores/play';
import { usePreferences } from './stores/preferences';
import { checkForUpdates } from './updates';
import { isFirstRun, markWelcomed } from './welcome';
import { stepZoom } from './zoom';

const { t, locale } = useI18n();
const store = usePlayStore();
const { play, fileName, dirty } = storeToRefs(store);
const preferences = usePreferences();
const layout = useLayout();
const { mode } = storeToRefs(useNavigation());

// Salvamento automático: a escolha fica nas preferências; quem grava é o store da peça.
watch(
  () => preferences.autoSave,
  (on) => (store.autoSave = on),
  { immediate: true },
);

// O Sumário só faz sentido junto do texto; na Estrutura a tabela ocupa o lugar.
const showOutline = computed(() => layout.outlineShown && mode.value === 'write');
// Em janela estreita, os painéis são gavetas por cima do texto (stores/layout.ts), fora da grade.
const columns = computed(() =>
  layout.narrow
    ? 'minmax(0, 1fr)'
    : [showOutline.value ? '220px' : '', 'minmax(0, 1fr)', layout.panelShown ? '280px' : ''].filter(Boolean).join(' '),
);
const drawerOpen = computed(() => layout.narrow && (showOutline.value || layout.panelShown));

onMounted(() =>
  guardUnsavedClose(
    () => dirty.value,
    () => t('file.confirmClose'),
    () => store.clearBackup(),
  ),
);

// Guia de boas-vindas: na primeira abertura e pelo menu "?".
const guideOpen = ref(false);

/** A peça de exemplo, pelo menu "?": pede confirmação antes de descartar alterações. */
async function openExample() {
  if (dirty.value && !(await confirmDialog(t('file.confirmDiscard')))) return;
  await store.openExample();
  mode.value = 'write';
}

// Na abertura: primeiro o trabalho que ficou sem salvar quando o app (ou o
// computador) caiu; na primeira vez, a peça de exemplo (a não ser que um
// arquivo tenha sido aberto por duplo clique) e o guia; depois, se
// houver, a versão nova do app.
onMounted(async () => {
  await store.checkRecovery((copy, recovered) => {
    const name = copy.fileName ?? (recovered.titlePage.title || t('app.untitled'));
    const time = new Intl.DateTimeFormat(locale.value, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(copy.savedAt));
    return confirmDialog(t('recovery.ask', { name, time }), { ok: t('recovery.recover'), cancel: t('recovery.discard') });
  });
  if (isFirstRun()) {
    markWelcomed();
    await store.openFirstExample();
    guideOpen.value = true;
  }
  await checkForUpdates({
    ask: (version) =>
      confirmDialog(t(dirty.value ? 'update.askUnsaved' : 'update.ask', { version }), { ok: t('update.install'), cancel: t('update.later') }),
    // Alterações não salvas vão para a cópia de segurança e voltam na próxima abertura.
    beforeInstall: () => store.backupNow(),
    failed: (error) => alertDialog(t('update.failed', { detail: error instanceof Error ? error.message : String(error) })),
  });
});

// Mapa de atalhos: menu "?", Ctrl+/ ou F1. A janela Sobre abre pelo mesmo menu.
const shortcutsOpen = ref(false);
const aboutOpen = ref(false);

/** Ctrl+= aumenta, Ctrl+− diminui e Ctrl+0 volta a 100%: a página no Escrever, o texto no Ensaiar. */
function zoomKey(event: KeyboardEvent): boolean {
  const current = mode.value;
  if (!(event.ctrlKey || event.metaKey) || event.altKey || current === 'structure') return false;
  const zoom = preferences.zoom;
  if (event.key === '=' || event.key === '+') zoom[current] = stepZoom(zoom[current], 1);
  else if (event.key === '-') zoom[current] = stepZoom(zoom[current], -1);
  else if (event.key === '0') zoom[current] = 1;
  else return false;
  return true;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && drawerOpen.value) {
    layout.closeDrawer();
    return;
  }
  if (zoomKey(event)) {
    event.preventDefault();
    return;
  }
  const isHelp = event.key === 'F1' || ((event.ctrlKey || event.metaKey) && event.key === '/');
  if (!isHelp) return;
  event.preventDefault();
  shortcutsOpen.value = !shortcutsOpen.value;
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="app">
    <header class="topbar">
      <span class="brand">Macbeth</span>
      <span class="file">
        {{ fileName ?? (play.titlePage.title || t('app.untitled')) }}
        <span v-if="store.saving" class="status dirty">● {{ t('file.saving') }}</span>
        <span v-else-if="fileName || dirty" class="status" :class="{ dirty }">● {{ dirty ? t('file.unsaved') : t('file.saved') }}</span>
      </span>
      <span class="spacer"></span>
      <ModeTabs />
      <!-- Em janela estreita, a barra quebra aqui e os botões vão para a segunda linha. -->
      <span class="row-break" aria-hidden="true"></span>
      <span class="spacer after-modes"></span>
      <FileActions />
      <LookToggle class="view-start" />
      <button type="button" class="panel-toggle" :aria-pressed="showOutline" @click="layout.toggleOutline()">
        {{ t('outline.toggle') }}
      </button>
      <button type="button" class="panel-toggle" data-guide="panel" :aria-pressed="layout.panelShown" @click="layout.togglePanel()">
        {{ t('panel.toggle') }}
      </button>
      <LanguageMenu />
      <HelpMenu @shortcuts="shortcutsOpen = true" @about="aboutOpen = true" @guide="guideOpen = true" @example="openExample" />
    </header>
    <ShortcutsDialog v-model:open="shortcutsOpen" />
    <AboutDialog v-model:open="aboutOpen" />
    <WelcomeGuide v-model:open="guideOpen" :example="store.isExample" />
    <div class="body" :style="{ gridTemplateColumns: columns }">
      <NoticeBar />
      <OutlinePane v-if="showOutline" :class="{ drawer: layout.narrow, 'drawer-left': layout.narrow }" />
      <div class="center">
        <!-- O editor fica montado na Estrutura, para preservar cursor e histórico. -->
        <main v-show="mode === 'write'" class="desk" data-guide="editor">
          <PlayEditor />
        </main>
        <StructureView v-if="mode === 'structure'" />
        <RehearseView v-if="mode === 'rehearse'" />
      </div>
      <!-- Gaveta aberta: um clique fora dela (no texto escurecido) a fecha. -->
      <div v-if="drawerOpen" class="scrim" @click="layout.closeDrawer()"></div>
      <PlayPanel v-if="layout.panelShown" :class="{ drawer: layout.narrow, 'drawer-right': layout.narrow }" />
    </div>
  </div>
</template>

<style scoped>
.app {
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr;
}

.topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--line);
  min-width: 0;
}

/* Quando falta espaço, só o nome do arquivo encolhe, até um mínimo. */
.topbar > * {
  flex-shrink: 0;
}

.topbar > .file {
  flex-shrink: 1;
  min-width: 90px;
}

.row-break {
  display: none;
}

/*
 * Janela estreita, em dois degraus (as larguras estão também em media.ts).
 * Até 1260 px: Novo, Abrir e Importar viram o menu Arquivo e os espaços
 * diminuem. Até 1040 px: a barra quebra em duas linhas; em cima a marca, o
 * arquivo e os modos, embaixo os botões, com os de visualização à direita.
 */
@media (max-width: 1260px) {
  .topbar {
    gap: 10px;
  }
}

@media (max-width: 1040px) {
  .topbar {
    flex-wrap: wrap;
    row-gap: 6px;
  }

  .row-break {
    display: block;
    flex-basis: 100%;
    height: 0;
  }

  .after-modes {
    display: none;
  }

  .view-start {
    margin-left: auto;
  }
}

.brand {
  font: 400 17px/1 var(--font-display);
}

/* O asterisco da marca: "a peça escocesa". */
.brand::after {
  content: '*';
  color: var(--accent);
}

.file {
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.status {
  margin-left: 6px;
  color: #2e9e5b;
}

.status.dirty {
  color: var(--muted);
}

.spacer {
  flex: 1;
}

.panel-toggle {
  padding: 5px 10px;
  border-radius: 7px;
  border: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
}

.panel-toggle[aria-pressed='true'] {
  background: var(--accent-soft);
  color: var(--ink);
}

.body {
  position: relative;
  display: grid;
  min-height: 0;
}

/* Janela estreita: Sumário e Peça abrem por cima do texto, sem espremê-lo. */
.drawer {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 20;
  width: min(300px, 85vw);
  box-shadow: 0 0 40px -8px rgb(0 0 0 / 40%);
}

.drawer-left {
  left: 0;
}

.drawer-right {
  right: 0;
}

.scrim {
  position: absolute;
  inset: 0;
  z-index: 19;
  background: rgb(0 0 0 / 25%);
}

.center {
  display: grid;
  min-height: 0;
  min-width: 0;
}

.desk {
  background: var(--desk);
  min-height: 0;
  overflow: auto;
  padding: 0 24px;
}
</style>
