<script setup lang="ts">
import { currentRevision, playFormat, playLanguage, revisionBase, suggestCharacters } from '@macbeth/core';
import { Placeholder } from '@tiptap/extensions/placeholder';
import { UndoRedo } from '@tiptap/extensions/undo-redo';
import { EditorState } from '@tiptap/pm/state';
import { Extension } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { playToDoc } from '../editor/convert';
import { CueSuggest, type CueSuggestState } from '../editor/cue-suggest';
import { CutCommand, toggleCut } from '../editor/cut';
import { Find, type FindState } from '../editor/find';
import { PlayKeymap } from '../editor/keymap';
import { elementIdAt, goToElement } from '../editor/navigate';
import { addNote, NotePins } from '../editor/notes';
import { renameCues } from '../editor/rename';
import { redrawRevisionMarks, RevisionMarks } from '../editor/revision-marks';
import { redrawSpellCheck, resetSpellCheck, SpellCheck } from '../editor/spellcheck';
import { playExtensions } from '../editor/schema';
import { UniqueIds } from '../editor/unique-ids';
import { spellClient } from '../spell/client';
import { wordsIn } from '../spell/words';
import { useEditorBridge } from '../stores/editor';
import { useNavigation } from '../stores/navigation';
import { usePlayStore } from '../stores/play';
import { useLayout } from '../stores/layout';
import { usePreferences } from '../stores/preferences';
import { stepZoom, wheelZoom } from '../zoom';
import { isFindKey, isReplaceKey, keyLabel } from '../shortcuts';
import CueSuggestList from './CueSuggestList.vue';
import FindBar from './FindBar.vue';
import SpellMenu, { type SpellTarget } from './SpellMenu.vue';
import ZoomControl from './ZoomControl.vue';

const { t } = useI18n();
const store = usePlayStore();
const navigation = useNavigation();
const preferences = usePreferences();
const layout = useLayout();
const bridge = useEditorBridge();
const page = ref<HTMLElement>();
const findBar = ref<InstanceType<typeof FindBar>>();
const findState = shallowRef<FindState | null>(null);
const suggestion = shallowRef<CueSuggestState>({ open: false, items: [], index: 0, from: 0 });

const PLACEHOLDER_KEYS: Record<string, string> = {
  act: 'act',
  scene: 'scene',
  direction: 'direction',
  speechCue: 'cue',
  speechParenthetical: 'parenthetical',
  speechLine: 'line',
};

/** Abre o painel na nota indicada (alfinete clicado ou nota recém-criada). */
function showNote(id: string) {
  layout.showPanel();
  bridge.focusedNote = id;
}

// Ctrl+Alt+M: nova nota na fala ou rubrica onde está o cursor.
const NoteShortcut = Extension.create({
  name: 'noteShortcut',
  addKeyboardShortcuts() {
    return {
      'Mod-Alt-m': () => {
        const note = addNote(this.editor.state, this.editor.view.dispatch);
        if (note) showNote(note.id);
        return true;
      },
    };
  },
});

/** Palavra sublinhada clicada com o botão direito (abre o menu de correção). */
const spellTarget = shallowRef<SpellTarget | null>(null);

/** Palavras dos nomes dos personagens: o corretor as aceita em qualquer lugar. */
const characterWords = computed(
  () => new Set(store.play.characters.flatMap((c) => wordsIn(c.name).map((w) => w.word.toLocaleLowerCase()))),
);

const editor = useEditor({
  extensions: [
    ...playExtensions,
    UndoRedo,
    UniqueIds,
    PlayKeymap,
    CutCommand,
    NotePins.configure({ onOpen: showNote }),
    RevisionMarks.configure({
      base: () => revisionBase(store.play),
      characterName: (id) => store.play.characters.find((c) => c.id === id)?.name,
    }),
    SpellCheck.configure({
      misspelled: (words) => spellClient.misspelled(words),
      isAccepted: (word) => {
        const lower = word.toLocaleLowerCase();
        return characterWords.value.has(lower) || bridge.ignoredWords.has(lower);
      },
    }),
    Find.configure({ onChange: (state) => (findState.value = state) }),
    NoteShortcut,
    CueSuggest.configure({
      suggest: (query) => suggestCharacters(store.play, query),
      onChange: (state) => (suggestion.value = state),
    }),
    // Além de orientar quem escreve, o texto de exemplo dá largura às partes
    // vazias da fala; sem isso o navegador não consegue pôr o cursor nelas.
    Placeholder.configure({
      includeChildren: true,
      showOnlyCurrent: false,
      // Só a chave: o texto vem das variáveis CSS da página (placeholderVars),
      // que acompanham a língua da interface sem precisar recalcular o editor.
      placeholder: ({ node }) => PLACEHOLDER_KEYS[node.type.name] ?? '',
    }),
  ],
  content: playToDoc(store.play),
  editorProps: {
    // O corretor do sistema fica desligado: quem corrige é o do Macbeth (SpellCheck),
    // na língua da peça. O lang ainda serve a leitores de tela e à hifenização.
    attributes: () => ({ class: 'script', spellcheck: 'false', lang: playLanguage(store.play) }),
    // Botão direito numa palavra sublinhada abre o menu de correção; no resto
    // do texto, fica o menu normal do sistema (copiar, colar…).
    handleDOMEvents: {
      contextmenu: (view, event) => {
        const word = (event.target as HTMLElement).closest('.misspelled');
        if (!word?.textContent) return false;
        event.preventDefault();
        const from = view.posAtDOM(word, 0);
        spellTarget.value = { word: word.textContent, from, to: from + word.textContent.length, x: event.clientX, y: event.clientY };
        return true;
      },
    },
  },
  onCreate: ({ editor }) => (bridge.editor = editor),
  onUpdate: ({ editor }) => {
    store.applyDoc(editor.getJSON());
    navigation.cursorElementId = elementIdAt(editor.state);
  },
  onSelectionUpdate: ({ editor }) => (navigation.cursorElementId = elementIdAt(editor.state)),
});

// Pedido de navegação vindo da lateral ou da tabela de cenas. Vindo da tabela,
// o texto acabou de reaparecer: espera um quadro para a tela se recompor, senão
// a rolagem e o foco se perdem.
watch(
  () => navigation.request,
  (request) => {
    if (!request) return;
    requestAnimationFrame(() => {
      if (editor.value) goToElement(editor.value, request.id);
    });
  },
  { flush: 'post' },
);

// Outra peça foi aberta (ou uma nova criada): o editor passa a mostrá-la, com o
// histórico zerado, para que Ctrl+Z não tente desfazer edições da peça anterior.
watch(
  () => store.revision,
  () => {
    const ed = editor.value;
    if (!ed) return;
    const doc = ed.schema.nodeFromJSON(playToDoc(store.play));
    ed.view.updateState(EditorState.create({ doc, plugins: ed.state.plugins }));
  },
);

// Personagem renomeado no painel: o nome muda em todas as falas dele no texto.
let names = new Map(store.play.characters.map((c) => [c.id, c.name]));
watch(
  () => store.play.characters,
  (characters) => {
    const previous = names;
    names = new Map(characters.map((c) => [c.id, c.name]));
    const ed = editor.value;
    if (!ed) return;
    for (const c of characters) {
      const old = previous.get(c.id);
      if (old !== undefined && old !== c.name) renameCues(ed.state, ed.view.dispatch, c.id, old, c.name);
    }
  },
);

// Idioma da peça trocado no painel: o editor reaplica os atributos (lang do corretor).
watch(
  () => playLanguage(store.play),
  () => {
    const ed = editor.value;
    if (ed) ed.view.dispatch(ed.state.tr.setMeta('addToHistory', false));
  },
);

// Idioma ou dicionário da peça mudou: o corretor troca de dicionário e verifica tudo de novo.
watch(
  () => [playLanguage(store.play), store.play.dictionary] as const,
  async ([language, dictionary]) => {
    await spellClient.setLanguage(language, dictionary ?? []);
    if (editor.value) resetSpellCheck(editor.value.view);
  },
  { immediate: true },
);

// Revisão nova (ou outro arquivo): as marcas passam a comparar com outro texto.
watch(
  () => revisionBase(store.play),
  () => {
    if (editor.value) redrawRevisionMarks(editor.value.view);
  },
);

// Personagens mudaram: os nomes aceitos mudam, sem precisar perguntar de novo ao corretor.
watch(characterWords, () => {
  if (editor.value) redrawSpellCheck(editor.value.view);
});

/** Textos de exemplo na língua da interface, como variáveis CSS (`--ph-cue`, `--ph-line`…). */
const placeholderVars = computed(() =>
  Object.fromEntries(
    Object.values(PLACEHOLDER_KEYS).map((key) => [`--ph-${key}`, JSON.stringify(t(`editor.placeholder.${key}`))]),
  ),
);

/** Zoom da página: os tamanhos dela são multiplicados por `--zoom`. */
const zoomVar = computed(() => ({ '--zoom': String(preferences.zoom.write) }));
const onWheel = wheelZoom((direction) => (preferences.zoom.write = stepZoom(preferences.zoom.write, direction)));

/** A cor da revisão atual, para as marcas do texto alterado. */
const revisionColor = computed(() => {
  const revision = currentRevision(store.play);
  return revision ? { '--rev-current': `var(--rev-${revision.color}, 128 128 128)` } : {};
});

function cut() {
  const ed = editor.value;
  if (!ed) return;
  toggleCut(ed.state, ed.view.dispatch);
  ed.view.focus();
}

/** Abre a busca, já com o trecho selecionado no texto, se ele couber numa parte só. */
function find(withReplace = false) {
  const ed = editor.value;
  if (!ed) return;
  const { $from, $to } = ed.state.selection;
  const selected = $from.sameParent($to) ? ed.state.doc.textBetween($from.pos, $to.pos, undefined, '\n') : '';
  void findBar.value?.start(ed.isFocused && !selected.includes('\n') ? selected : '', withReplace);
}

// Ctrl+F e Ctrl+H valem com o foco em qualquer lugar da tela; F3 anda pelos achados.
function onKeydown(event: KeyboardEvent) {
  if (navigation.mode !== 'write') return;
  if (isFindKey(event)) find();
  else if (isReplaceKey(event)) find(true);
  else if (event.key === 'F3' && findBar.value?.isOpen) findBar.value.step(event.shiftKey ? -1 : 1);
  else return;
  event.preventDefault();
}
onMounted(() => window.addEventListener('keydown', onKeydown));

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  bridge.editor = null;
  editor.value?.destroy();
});
</script>

<template>
  <div class="tools" :style="zoomVar">
    <div class="toolbar">
      <!-- mousedown.prevent mantém a seleção do texto ao clicar no botão. -->
      <button type="button" :title="t('editor.toolbar.cutHint')" @mousedown.prevent @click="cut">
        {{ t('editor.toolbar.cut') }} <kbd>Ctrl+Shift+X</kbd>
      </button>
      <button type="button" :title="t('editor.toolbar.findHint')" @mousedown.prevent @click="find()">
        {{ t('editor.toolbar.find') }} <kbd>{{ keyLabel('Mod') }}+F</kbd>
      </button>
      <label><input v-model="preferences.showCuts" type="checkbox" /> {{ t('editor.toolbar.showCuts') }}</label>
      <span class="spacer"></span>
      <ZoomControl v-model="preferences.zoom.write" />
    </div>
    <FindBar v-if="editor" ref="findBar" :editor="editor" :state="findState" />
  </div>
  <div
    ref="page"
    class="page"
    :class="[`fmt-${playFormat(store.play)}`, { 'hide-cuts': !preferences.showCuts }]"
    :style="[placeholderVars, revisionColor, zoomVar]"
    @wheel="onWheel"
  >
    <EditorContent :editor="editor" />
    <CueSuggestList v-if="editor && page && suggestion.open" :editor="editor" :state="suggestion" :container="page" />
    <SpellMenu v-if="editor && spellTarget" :key="spellTarget.from" :editor="editor" :target="spellTarget" @close="spellTarget = null" />
  </div>
</template>

<style scoped>
.tools {
  position: sticky;
  top: 0;
  z-index: 2;
  container-type: inline-size;
  /* Acompanha a página, mas não fica estreita demais para os botões. */
  max-width: max(640px, calc(640px * var(--zoom)));
  margin: 0 auto;
  background: var(--desk);
  font-size: 12px;
  color: var(--muted);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 2px;
}

.toolbar button {
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--page);
  color: var(--ink);
}

.toolbar kbd {
  font: 500 10px/1 var(--font-label);
  color: var(--muted);
  margin-left: 4px;
}

.toolbar label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toolbar input {
  accent-color: var(--accent);
}

.toolbar .spacer {
  flex: 1;
}

.toolbar button,
.toolbar label {
  white-space: nowrap;
}

/* Com pouco espaço, os botões ficam sem o atalho escrito (ele continua na dica). */
@container (max-width: 600px) {
  .toolbar kbd {
    display: none;
  }
}

.page {
  position: relative;
  background: var(--page);
  max-width: calc(640px * var(--zoom));
  min-height: calc(900px * var(--zoom));
  margin: 6px auto 60px;
  padding: calc(56px * var(--zoom)) calc(64px * var(--zoom)) calc(72px * var(--zoom));
  box-shadow:
    0 1px 3px rgb(0 0 0 / 12%),
    0 12px 32px -16px rgb(0 0 0 / 25%);
  font: 400 calc(14.5px * var(--zoom)) / 1.55 var(--font-script);
  color: var(--ink);
}

/* Palavra que o corretor não reconhece. */
.page :deep(.misspelled) {
  text-decoration: underline wavy var(--cut);
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

/* Localizar: todos os achados, e o atual em destaque. A margem o afasta das bordas ao rolar até ele. */
.page :deep(.find-match) {
  background: color-mix(in srgb, var(--find) 35%, transparent);
  border-radius: 2px;
}

.page :deep(.find-current) {
  background: var(--find);
  color: var(--find-ink);
  scroll-margin: 25vh 0;
}

/* Corte da direção: o texto continua, riscado em vermelho; pode sumir da tela. */
.page :deep(.cut) {
  color: var(--cut);
  text-decoration: line-through;
  text-decoration-thickness: 1.5px;
}

.page.hide-cuts :deep(.cut),
.page.hide-cuts :deep(.fully-cut) {
  display: none;
}

/* Um achado dentro de um corte oculto aparece enquanto for o atual. */
.page.hide-cuts :deep(.cut:has(.find-current)) {
  display: inline;
}

.page.hide-cuts :deep(.fully-cut:has(.find-current)) {
  display: block;
}

/* Fala cortada inteira: o nome e o parentético também aparecem riscados. */
.page :deep(.fully-cut .speech-cue),
.page :deep(.fully-cut .speech-parenthetical),
.page :deep(.el-direction.fully-cut) {
  color: var(--cut);
  text-decoration: line-through;
  text-decoration-thickness: 1.5px;
}

/*
 * Revisão atual: o texto alterado ganha um fundo na cor dela, e o elemento,
 * uma barra na margem direita (onde o PDF põe o asterisco). A margem
 * negativa compensa o recuo, para a barra não estreitar o texto.
 */
.page :deep(.rev-text) {
  background: rgb(var(--rev-current) / 28%);
  border-radius: 2px;
}

.page :deep(.revised) {
  margin-right: -24px;
  padding-right: 20px;
  border-right: 4px solid rgb(var(--rev-current));
}

/* Alfinete de nota na margem, à esquerda do elemento. */
.page :deep(.el) {
  position: relative;
}

.page :deep(.notepin) {
  position: absolute;
  /* Na margem esquerda, que cresce e encolhe com o zoom. */
  left: calc(-46px * var(--zoom));
  top: 0;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 11px;
  background: var(--note);
  color: var(--note-ink);
  border: 1px solid color-mix(in srgb, var(--note-ink) 30%, transparent);
  font: 700 10.5px/20px var(--font-label);
  font-style: normal;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
}

.page :deep(.notepin.resolved) {
  opacity: 0.45;
}

.page :deep(.script) {
  outline: none;
  min-height: 100%;
}

.page :deep(.el) {
  margin: 0 0 calc(14px * var(--zoom));
  font: inherit;
}

.page :deep(.el-act) {
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: calc(4px * var(--zoom));
}

.page :deep(.el-scene) {
  text-align: center;
  font-weight: 700;
  margin-bottom: calc(18px * var(--zoom));
}

.page :deep(.el-direction) {
  font-style: italic;
}

.page :deep(.speech-cue) {
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.page :deep(.speech-parenthetical) {
  font-style: italic;
}

/*
 * Em linha: o padrão das edições brasileiras.
 *   MACBETH – (baixo) Dia tão feio e tão belo eu nunca vi.
 *   (Trovão. Entram as Bruxas.)
 *
 * O personagem e o parentético flutuam à esquerda e o texto da fala é um
 * bloco comum: a primeira linha contorna o nome e as seguintes voltam para a
 * margem. Não dá para usar partes "inline": numa parte inline vazia o
 * navegador joga o cursor de volta para o fim do nome.
 */
.fmt-inline :deep(.el-direction)::before {
  content: '(';
}

.fmt-inline :deep(.el-direction)::after {
  content: ')';
}

.fmt-inline :deep(.speech-cue),
.fmt-inline :deep(.speech-parenthetical) {
  float: left;
  position: relative;
  margin-right: 1ch;
}

.fmt-inline :deep(.speech-cue)::after {
  content: '\00a0–';
  font-weight: 400;
}

.fmt-inline :deep(.speech-parenthetical)::before {
  content: '(';
}

.fmt-inline :deep(.speech-parenthetical)::after {
  content: ')';
}

.fmt-inline :deep(.speech-line) {
  display: block;
}

.fmt-inline :deep(.el-speech)::after {
  content: '';
  display: block;
  clear: both;
}

/*
 * Centralizado: o padrão em inglês.
 *                 MACBETH
 *                 (baixo)
 *   Dia tão feio e tão belo eu nunca vi.
 *                     (Trovão. Entram as Bruxas.)
 */
.fmt-centered :deep(.el-direction) {
  margin-left: 33%;
}

.fmt-centered :deep(.el-direction)::before,
.fmt-centered :deep(.speech-parenthetical)::before {
  content: '(';
}

.fmt-centered :deep(.el-direction)::after,
.fmt-centered :deep(.speech-parenthetical)::after {
  content: ')';
}

.fmt-centered :deep(.speech-cue),
.fmt-centered :deep(.speech-parenthetical) {
  display: block;
  position: relative;
  text-align: center;
}

.fmt-centered :deep(.speech-line) {
  display: block;
}

/* Elementos vazios mostram o texto de exemplo, sem ocupar o lugar do cursor. */
.page :deep(.is-empty)::before {
  color: var(--muted);
  font-weight: 400;
  font-style: normal;
  pointer-events: none;
}

.page :deep(.el-act.is-empty)::before,
.page :deep(.el-scene.is-empty)::before {
  display: block;
  height: 0;
}

.page :deep(.el-act.is-empty)::before {
  content: var(--ph-act);
}

.page :deep(.el-scene.is-empty)::before {
  content: var(--ph-scene);
}

.fmt-inline :deep(.el-direction.is-empty)::before {
  content: '(' var(--ph-direction) ')';
  float: left;
  height: 0;
}

.fmt-inline :deep(.el-direction.is-empty)::after,
.fmt-inline :deep(.speech-cue.is-empty)::after,
.fmt-inline :deep(.speech-parenthetical.is-empty)::after {
  content: none;
}

/* Nome e parentético vazios ganham a largura do texto de exemplo. */
.fmt-inline :deep(.speech-cue.is-empty) {
  min-width: 11ch;
}

.fmt-inline :deep(.speech-parenthetical.is-empty) {
  min-width: 14ch;
}

.fmt-inline :deep(.speech-cue.is-empty)::before,
.fmt-inline :deep(.speech-parenthetical.is-empty)::before {
  content: var(--ph-cue);
  position: absolute;
  left: 0;
  white-space: nowrap;
}

.fmt-inline :deep(.speech-parenthetical.is-empty)::before {
  content: '(' var(--ph-parenthetical) ')';
}

.fmt-inline :deep(.speech-line.is-empty)::before {
  content: var(--ph-line);
  float: left;
  height: 0;
}

/*
 * No Centralizado o cursor fica no meio da linha vazia; o exemplo se
 * sobrepõe a ele, centralizado, em vez de empurrá-lo.
 */
.fmt-centered :deep(.el-direction.is-empty)::before {
  content: '(' var(--ph-direction) ')';
  float: left;
  height: 0;
}

.fmt-centered :deep(.el-direction.is-empty)::after,
.fmt-centered :deep(.speech-parenthetical.is-empty)::after {
  content: none;
}

.fmt-centered :deep(.speech-cue.is-empty)::before,
.fmt-centered :deep(.speech-parenthetical.is-empty)::before {
  content: var(--ph-cue);
  position: absolute;
  left: 0;
  right: 0;
  text-align: center;
  white-space: nowrap;
}

.fmt-centered :deep(.speech-parenthetical.is-empty)::before {
  content: '(' var(--ph-parenthetical) ')';
}

.fmt-centered :deep(.speech-line.is-empty)::before {
  content: var(--ph-line);
  float: left;
  height: 0;
}
</style>
