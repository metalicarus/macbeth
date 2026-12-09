import { onBeforeUnmount, ref, type Ref } from 'vue';

/*
 * Larguras em que a barra do alto muda (ver App.vue). Os mesmos valores
 * estão nas media queries do CSS: mudou aqui, muda lá.
 */
/** Abaixo disto, Novo, Abrir e Importar viram o menu Arquivo e Papel/Coxia vira um botão só. */
export const COMPACT_BAR = '(max-width: 1200px)';

/** Acompanha uma media query: o valor muda quando a janela muda de tamanho. */
export function useMediaQuery(query: string): Ref<boolean> {
  const list = window.matchMedia(query);
  const matches = ref(list.matches);
  const update = (event: MediaQueryListEvent) => (matches.value = event.matches);
  list.addEventListener('change', update);
  onBeforeUnmount(() => list.removeEventListener('change', update));
  return matches;
}
