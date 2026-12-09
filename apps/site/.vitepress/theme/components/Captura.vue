<script setup lang="ts">
/*
 * Captura de tela do app, colada na folha do caderno com fita. Uso no .md:
 *
 *   <Captura nome="escrever-enter" legenda="Enter cria o próximo elemento." />
 *
 * A imagem vem de public/capturas/<língua>/<nome>.png, gerada pelo script de
 * capturas (fase 2). Enquanto o arquivo não existe, nenhuma página usa isto.
 */
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import Fita from './Fita.vue';

const props = defineProps<{ nome: string; legenda?: string }>();
const { lang } = useData();
const src = computed(() => withBase(`/capturas/${lang.value}/${props.nome}.png`));
</script>

<template>
  <figure class="captura">
    <Fita class="f1" cor="#e9e0c9" style="--fita-w: 64px; --fita-h: 16px" />
    <Fita class="f2" cor="#e9e0c9" style="--fita-w: 64px; --fita-h: 16px" />
    <img :src="src" :alt="legenda ?? ''" loading="lazy" />
    <figcaption v-if="legenda">{{ legenda }}</figcaption>
  </figure>
</template>

<style scoped>
.captura {
  position: relative;
  margin: 1.6em 0;
  padding: 10px 10px 0;
  background: #fff;
  box-shadow: 0 12px 26px -14px rgb(28 30 38 / 45%);
  transform: rotate(-0.4deg);
}

.captura img {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--line);
}

figcaption {
  padding: 8px 2px 10px;
  font: italic 500 0.9rem/1.35 var(--font-label);
  color: var(--pencil);
}

.f1,
.f2 {
  position: absolute;
  top: -10px;
}

.f1 {
  left: -12px;
  transform: rotate(-32deg);
}

.f2 {
  right: -12px;
  transform: rotate(30deg);
}
</style>
