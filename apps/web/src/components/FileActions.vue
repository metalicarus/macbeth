<script setup lang="ts">
import { MbthError, playToFountain } from '@macbeth/core';
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from 'reka-ui';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { baseName, fileProvider, FOUNTAIN_FILE, PDF_FILE, suggestedFileName } from '../files';
import { alertDialog, confirmDialog } from '../files/dialogs';
import { clearRecent, forgetRecent, recentFiles } from '../files/recent';
import { onOpenRequests } from '../files/requests';
import { ImportError } from '../import';
import { COMPACT_BAR, useMediaQuery } from '../media';
import { scriptFonts } from '../print/fonts';
import { playToPdf } from '../print/pdf';
import { revisionLabel } from '../revisions';
import { useNotice } from '../stores/notice';
import { usePlayStore } from '../stores/play';
import { usePreferences } from '../stores/preferences';

const { t } = useI18n();
const store = usePlayStore();
const preferences = usePreferences();
const notice = useNotice();

async function discardChanges(): Promise<boolean> {
  return !store.dirty || confirmDialog(t('file.confirmDiscard'));
}

async function run(action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch (error) {
    const text =
      error instanceof MbthError
        ? t(`file.errors.${error.code}`)
        : error instanceof ImportError
          ? t(`import.errors.${error.code}`)
          : t('file.errors.generic', { detail: error instanceof Error ? error.message : String(error) });
    await alertDialog(text);
  }
}

const newPlay = () => run(async () => (await discardChanges()) && store.newPlay());
const open = () => run(async () => (await discardChanges()) && store.open());
const save = (as = false) => run(() => store.save(t('app.untitled'), as));

/** Recentes e duplo clique: abre sem perguntar o arquivo; se ele sumiu, sai da lista. */
const openPath = (path: string) =>
  run(async () => {
    if (!(await discardChanges())) return;
    try {
      await store.openPath(path);
    } catch (error) {
      if (error instanceof MbthError) throw error;
      forgetRecent(path);
      await alertDialog(t('file.errors.missing', { name: baseName(path) }));
    }
  });

const canOpenPath = Boolean(fileProvider().openPath);

/** Janela estreita: Novo, Abrir (com os recentes) e Importar ficam no menu Arquivo. */
const compact = useMediaQuery(COMPACT_BAR);

/** Pasta do arquivo, para distinguir dois recentes com o mesmo nome. */
const folderOf = (path: string) => path.slice(0, path.length - baseName(path).length - 1);

const importFile = () =>
  run(async () => {
    if (!(await discardChanges())) return;
    const summary = await store.importFrom();
    if (!summary) return;
    notice.show(
      t('import.summary', {
        acts: t('import.acts', summary.acts),
        scenes: t('import.scenes', summary.scenes),
        characters: t('import.characters', summary.characters),
        speeches: t('import.speeches', summary.speeches),
      }),
    );
  });

/** Com cortes na peça, o Exportar oferece dois PDFs: a versão do espetáculo e a cópia da direção. */
const hasCuts = computed(() =>
  store.play.acts.some((act) => act.scenes.some((scene) => scene.elements.some((e) => e.cuts?.length))),
);

/** Nome sugerido para o que é exportado: o do arquivo, o título da peça ou "Sem título". */
const exportName = () => store.fileName?.replace(/\.mbth$/i, '') || store.play.titlePage.title || t('app.untitled');

const exportPdf = (cuts: 'omit' | 'strike' = 'omit') =>
  run(async () => {
    const labels = {
      continues: t('print.continues'),
      continued: t('print.continued'),
      cast: t('print.cast'),
      revisions: (store.play.revisions ?? []).map(revisionLabel),
    };
    const bytes = await playToPdf(store.play, await scriptFonts(), labels, cuts);
    const name = cuts === 'strike' ? `${exportName()} (${t('file.directorSuffix')})` : exportName();
    await fileProvider().save(bytes, null, suggestedFileName(name, PDF_FILE.extension), PDF_FILE);
  });

const exportFountain = () =>
  run(async () => {
    const bytes = new TextEncoder().encode(playToFountain(store.play));
    await fileProvider().save(bytes, null, suggestedFileName(exportName(), FOUNTAIN_FILE.extension), FOUNTAIN_FILE);
  });

function onKeydown(event: KeyboardEvent) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
  const key = event.key.toLowerCase();
  const actions: Record<string, () => void> = {
    n: newPlay,
    o: open,
    i: importFile,
    s: () => save(event.shiftKey),
    p: () => exportPdf(event.shiftKey ? 'strike' : 'omit'),
  };
  const action = actions[key];
  if (!action) return;
  event.preventDefault();
  action();
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));

let stopRequests: (() => void) | null = null;
onMounted(async () => {
  await store.whenReady();
  stopRequests = await onOpenRequests(openPath);
});
onBeforeUnmount(() => stopRequests?.());
</script>

<template>
  <div class="actions">
    <DropdownMenuRoot v-if="compact">
      <DropdownMenuTrigger as-child>
        <button type="button">{{ t('file.menu') }} ▾</button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent class="popup-menu" align="start" :side-offset="6">
          <DropdownMenuItem class="popup-menu-item shortcut" @select="newPlay">
            <span>{{ t('file.new') }}</span>
            <small>Ctrl+N</small>
          </DropdownMenuItem>
          <DropdownMenuItem class="popup-menu-item shortcut" @select="open">
            <span>{{ t('file.open') }}</span>
            <small>Ctrl+O</small>
          </DropdownMenuItem>
          <DropdownMenuSub v-if="canOpenPath && recentFiles.length">
            <DropdownMenuSubTrigger class="popup-menu-item shortcut">
              <span>{{ t('file.recent') }}</span>
              <small>▸</small>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent class="popup-menu recent-menu" :side-offset="4">
                <DropdownMenuItem
                  v-for="file in recentFiles"
                  :key="file.path"
                  class="popup-menu-item"
                  :title="file.path"
                  @select="openPath(file.path)"
                >
                  <span>{{ file.name }}</span>
                  <small>{{ folderOf(file.path) }}</small>
                </DropdownMenuItem>
                <DropdownMenuSeparator class="popup-menu-separator" />
                <DropdownMenuItem class="popup-menu-item" @select="clearRecent()">{{ t('file.clearRecent') }}</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
          <DropdownMenuItem class="popup-menu-item shortcut" @select="importFile">
            <span>{{ t('import.button') }} .docx, .odt, Fountain</span>
            <small>Ctrl+I</small>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
    <button v-if="!compact" type="button" :title="`${t('file.new')} (Ctrl+N)`" @click="newPlay">{{ t('file.new') }}</button>
    <span v-if="!compact" class="split">
      <button type="button" :title="`${t('file.open')} (Ctrl+O)`" @click="open">{{ t('file.open') }}</button>
      <DropdownMenuRoot v-if="canOpenPath && recentFiles.length">
        <DropdownMenuTrigger as-child>
          <button type="button" class="more" :aria-label="t('file.recent')" :title="t('file.recent')">▾</button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent class="popup-menu recent-menu" align="start" :side-offset="6">
            <DropdownMenuLabel class="popup-menu-label">{{ t('file.recent') }}</DropdownMenuLabel>
            <DropdownMenuItem v-for="file in recentFiles" :key="file.path" class="popup-menu-item" :title="file.path" @select="openPath(file.path)">
              <span>{{ file.name }}</span>
              <small>{{ folderOf(file.path) }}</small>
            </DropdownMenuItem>
            <DropdownMenuSeparator class="popup-menu-separator" />
            <DropdownMenuItem class="popup-menu-item" @select="clearRecent()">{{ t('file.clearRecent') }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
    </span>
    <button v-if="!compact" type="button" :title="`${t('import.button')} .docx, .odt, Fountain (Ctrl+I)`" @click="importFile">
      {{ t('import.button') }}
    </button>
    <DropdownMenuRoot>
      <DropdownMenuTrigger as-child>
        <button type="button" data-guide="export">{{ t('file.export') }} ▾</button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent class="popup-menu" align="end" :side-offset="6">
          <template v-if="hasCuts">
            <DropdownMenuItem class="popup-menu-item" @select="exportPdf('omit')">
              <span>{{ t('file.exportShow') }}</span>
              <small>{{ t('file.exportShowHint') }}</small>
            </DropdownMenuItem>
            <DropdownMenuItem class="popup-menu-item" @select="exportPdf('strike')">
              <span>{{ t('file.exportDirector') }}</span>
              <small>{{ t('file.exportDirectorHint') }}</small>
            </DropdownMenuItem>
          </template>
          <DropdownMenuItem v-else class="popup-menu-item" @select="exportPdf()">
            <span>PDF</span>
            <small>{{ t('file.exportPdfHint') }}</small>
          </DropdownMenuItem>
          <DropdownMenuSeparator class="popup-menu-separator" />
          <DropdownMenuItem class="popup-menu-item" @select="exportFountain">
            <span>Fountain</span>
            <small>{{ t(hasCuts ? 'file.exportFountainCutsHint' : 'file.exportFountainHint') }}</small>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
    <span class="split save">
      <button
        type="button"
        class="primary"
        :title="`${t('file.save')} (Ctrl+S) · ${t('file.saveAs')} (Ctrl+Shift+S)`"
        @click="save()"
      >
        {{ t('file.save') }}
      </button>
      <DropdownMenuRoot>
        <DropdownMenuTrigger as-child>
          <button type="button" class="primary more" :aria-label="t('file.saveMenu')" :title="t('file.saveMenu')">▾</button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent class="popup-menu" align="end" :side-offset="6">
            <DropdownMenuItem class="popup-menu-item shortcut" @select="save(true)">
              <span>{{ t('file.saveAs') }}</span>
              <small>Ctrl+Shift+S</small>
            </DropdownMenuItem>
            <DropdownMenuSeparator class="popup-menu-separator" />
            <DropdownMenuCheckboxItem v-model="preferences.autoSave" class="popup-menu-item check">
              <span class="tick"><DropdownMenuItemIndicator>✓</DropdownMenuItemIndicator></span>
              <span>{{ t('file.autoSave') }}</span>
              <small>{{ t('file.autoSaveHint') }}</small>
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
    </span>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  gap: 4px;
}

button {
  padding: 5px 10px;
  border-radius: 7px;
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
}

button:hover {
  color: var(--ink);
  background: var(--pane);
}

.split {
  display: flex;
}

/* O ▾ fica colado ao Abrir, como um botão só. */
.split .more {
  padding: 5px 5px;
  margin-left: -6px;
}

button.primary {
  background: var(--accent);
  color: var(--accent-ink);
  font-weight: 600;
}

/* Salvar e o ▾ formam um botão só, com um fio entre os dois. */
.save .primary:first-child {
  border-radius: 7px 0 0 7px;
}

.save .more {
  margin-left: 0;
  padding: 5px 6px;
  border-radius: 0 7px 7px 0;
  border-left: 1px solid rgb(255 255 255 / 30%);
}
</style>
