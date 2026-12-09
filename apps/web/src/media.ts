import { onScopeDispose, ref, type Ref } from 'vue';

/*
 * Larguras em que a barra do alto muda (ver App.vue). Os mesmos valores
 * estão nas media queries do CSS: mudou aqui, muda lá.
 */
/** Abaixo disto, Novo, Abrir e Importar viram o menu Arquivo e Papel/Coxia vira um botão só. */
export const COMPACT_BAR = '(max-width: 1260px)';

/** Abaixo disto, Sumário e Peça abrem por cima do texto, como gaveta (stores/layout.ts). */
export const DRAWER_LAYOUT = '(max-width: 1000px)';

/**
 * Acompanha uma media query: o valor muda quando a janela muda de tamanho.
 * Serve em componentes e em stores (para de ouvir quando eles somem).
 */
export function useMediaQuery(query: string): Ref<boolean> {
  const list = window.matchMedia(query);
  const matches = ref(list.matches);
  const update = (event: MediaQueryListEvent) => (matches.value = event.matches);
  list.addEventListener('change', update);
  onScopeDispose(() => list.removeEventListener('change', update));
  return matches;
}
