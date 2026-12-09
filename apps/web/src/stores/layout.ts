import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { DRAWER_LAYOUT, useMediaQuery } from '../media';
import { useNavigation } from './navigation';
import { usePreferences } from './preferences';

/*
 * Onde ficam o Sumário (à esquerda) e o painel Peça (à direita).
 *
 * Em janela larga, são colunas ao lado do texto, e a escolha de abrir ou
 * fechar fica guardada nas preferências. Em janela estreita, abrir os dois
 * espremeria o texto; então eles viram gavetas por cima dele, uma de cada
 * vez, que começam fechadas e não mexem nas preferências.
 */
export const useLayout = defineStore('layout', () => {
  const preferences = usePreferences();
  const navigation = useNavigation();

  const narrow = useMediaQuery(DRAWER_LAYOUT);
  /** A gaveta aberta em janela estreita. */
  const drawer = ref<'outline' | 'panel' | null>(null);

  const outlineShown = computed(() => (narrow.value ? drawer.value === 'outline' : preferences.outlineOpen));
  const panelShown = computed(() => (narrow.value ? drawer.value === 'panel' : preferences.panelOpen));

  function toggleOutline() {
    if (narrow.value) drawer.value = drawer.value === 'outline' ? null : 'outline';
    else preferences.outlineOpen = !preferences.outlineOpen;
  }

  function togglePanel() {
    if (narrow.value) drawer.value = drawer.value === 'panel' ? null : 'panel';
    else preferences.panelOpen = !preferences.panelOpen;
  }

  /** Abre o painel Peça (para mostrar uma nota, por exemplo). */
  function showPanel() {
    if (narrow.value) drawer.value = 'panel';
    else preferences.panelOpen = true;
  }

  function closeDrawer() {
    drawer.value = null;
  }

  // Mudou a largura da janela: a gaveta aberta não faz mais sentido.
  watch(narrow, closeDrawer);
  // Foi para um trecho do texto (pelo Sumário ou por uma nota): a gaveta sai da frente.
  watch(() => navigation.request, closeDrawer);

  return { narrow, drawer, outlineShown, panelShown, toggleOutline, togglePanel, showPanel, closeDrawer };
});
