<script setup lang="ts">
/*
 * O que o Macbeth faz, em seis deixas. Cada uma traz uma miniatura feita em
 * CSS, no lugar de captura de tela: dá a ideia sem depender da língua.
 */
import type { Strings } from '../i18n';
import Fita from './Fita.vue';

defineProps<{ s: Strings['second'] }>();

const colors = ['var(--c-blue)', 'var(--c-red)', 'var(--c-green)', 'var(--c-yellow)', 'var(--c-magenta)', 'var(--c-teal)'];

/* Quem fala em cada cena: 1 fala, 0 não está. */
const grid = [
  [1, 1, 0, 1, 0, 1, 1, 0],
  [1, 0, 1, 1, 1, 0, 1, 1],
  [0, 1, 1, 0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 1, 0, 0],
  [0, 0, 1, 1, 0, 0, 1, 1],
];
const gridColors = ['var(--c-red)', 'var(--c-blue)', 'var(--c-green)', 'var(--c-magenta)', 'var(--c-teal)'];
</script>

<template>
  <ol class="deixas">
    <li v-for="(cue, i) in s.cues" :key="cue.key" class="deixa" :style="{ '--cor': colors[i] }">
      <Fita class="marca" forma="t" :cor="colors[i]" />
      <p class="rotulo numero">{{ s.cue }} {{ String(i + 1).padStart(2, '0') }}</p>
      <h3>{{ cue.title }}</h3>

      <div class="miniatura" aria-hidden="true">
        <template v-if="cue.key === 'escrever'">
          <div class="mini-pagina">
            <span class="m-ato">{{ s.mini.act }}</span>
            <span class="m-rub">({{ s.mini.direction }})</span>
            <span><b>{{ s.mini.who }}</b> — {{ s.mini.line }}<i class="cursor" /></span>
          </div>
          <span class="tecla">Enter</span><span class="tecla">Tab</span>
        </template>

        <template v-else-if="cue.key === 'dirigir'">
          <div class="mini-pagina revisada">
            <span><b>{{ s.mini.cutWho }}</b> — <s>{{ s.mini.cut }}</s> {{ s.mini.kept }}</span>
            <span class="alfinete">1</span>
          </div>
        </template>

        <template v-else-if="cue.key === 'estrutura'">
          <div class="tabela">
            <template v-for="(row, r) in grid" :key="r">
              <i v-for="(cell, c) in row" :key="c" :style="cell ? { background: gridColors[r] } : undefined" />
            </template>
          </div>
        </template>

        <template v-else-if="cue.key === 'ensaiar'">
          <div class="mini-pagina">
            <span class="m-deixa">{{ s.mini.cueLine }}</span>
            <span><b>{{ s.mini.rehearseWho }}</b> — {{ s.mini.letters }}</span>
          </div>
        </template>

        <template v-else-if="cue.key === 'pdf'">
          <div class="folhas">
            <i /><i /><i class="rosto"><b>MACBETH</b><small>{{ s.mini.subtitle }}</small></i>
          </div>
        </template>

        <template v-else>
          <div class="formatos">
            <span>.docx</span><span>.odt</span><span>.fountain</span>
            <span class="seta">→</span>
            <span class="mbth">.mbth</span>
          </div>
        </template>
      </div>

      <p class="texto">{{ cue.text }}</p>
    </li>
  </ol>

  <ul class="extras rotulo">
    <li v-for="e in s.extras" :key="e">{{ e }}</li>
  </ul>
</template>

<style scoped>
.deixas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  background: var(--line);
  border: 1px solid var(--line);
}

.deixa {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 26px 28px;
  background: #0f1117;
  overflow: hidden;
}

.marca {
  position: absolute;
  top: -2px;
  right: 22px;
  --fita-w: 34px;
  --fita-h: 8px;
}

.numero {
  margin: 0;
  color: var(--cor);
}

.deixa h3 {
  margin: 6px 0 18px;
  font: 400 2rem/1 var(--font-display);
  color: #f1ece2;
}

.texto {
  margin: 18px 0 0;
  font-size: 0.93rem;
  line-height: 1.6;
  color: #b4b8c6;
}

.miniatura {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 112px;
  padding: 12px;
  background:
    var(--grain),
    #171a22;
  border: 1px solid #23262f;
  border-radius: 4px;
}

.mini-pagina {
  position: relative;
  display: grid;
  gap: 4px;
  flex: 1;
  padding: 12px 14px;
  background: #f4f1ea;
  color: #1c1e26;
  font: 400 0.72rem/1.45 var(--font-script);
  box-shadow: 0 6px 16px rgb(0 0 0 / 45%);
  transform: rotate(-0.8deg);
}

.mini-pagina b {
  text-transform: uppercase;
}

.m-ato {
  text-align: center;
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.m-rub {
  font-style: italic;
  color: #6a6f80;
}

.cursor {
  display: inline-block;
  width: 1px;
  height: 1em;
  margin-left: 1px;
  vertical-align: -2px;
  background: #1c1e26;
  animation: pisca 1s steps(1) infinite;
}

@keyframes pisca {
  50% {
    opacity: 0;
  }
}

.tecla {
  align-self: flex-end;
  padding: 5px 8px;
  border: 1px solid #3a3e4b;
  border-bottom-width: 3px;
  border-radius: 5px;
  font: 600 0.68rem/1 var(--font-label);
  color: #dadde6;
  background: #20232c;
}

.revisada {
  padding-left: 18px;
  background-image: linear-gradient(rgb(74 134 232 / 22%), rgb(74 134 232 / 22%));
  background-size: 100% 52%;
  background-position: 0 100%;
  background-repeat: no-repeat;
}

.revisada::before {
  content: '*';
  position: absolute;
  left: 5px;
  bottom: 8px;
  font-weight: 700;
  color: rgb(74 134 232);
}

.revisada s {
  color: var(--cut);
  text-decoration-thickness: 1.5px;
}

.alfinete {
  position: absolute;
  top: -8px;
  right: -8px;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f2a93b;
  color: #1a1206;
  font: 700 0.66rem/1 var(--font-label);
  box-shadow: 0 2px 6px rgb(0 0 0 / 50%);
}

.tabela {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
  width: 100%;
}

.tabela i {
  aspect-ratio: 1;
  border-radius: 2px;
  background: #23262f;
}

.m-deixa {
  padding: 2px 4px;
  background: #fff1c4;
  color: #5a4500;
}

.folhas {
  position: relative;
  width: 84px;
  height: 104px;
  margin: 0 auto;
}

.folhas i {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 4px;
  background: #f4f1ea;
  box-shadow: 0 4px 10px rgb(0 0 0 / 45%);
}

.folhas i:nth-child(1) {
  transform: rotate(7deg) translate(14px, 2px);
}

.folhas i:nth-child(2) {
  transform: rotate(-4deg) translate(-8px, 0);
}

.rosto {
  text-align: center;
  color: #1c1e26;
}

.rosto b {
  font: 700 0.7rem/1 var(--font-script);
  letter-spacing: 0.12em;
}

.rosto small {
  font: 400 0.5rem/1 var(--font-script);
}

.formatos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font: 700 0.75rem/1 var(--font-script);
}

.formatos span {
  padding: 6px 8px;
  border: 1px dashed #3a3e4b;
  color: #b4b8c6;
}

.formatos .seta {
  border: 0;
  color: var(--accent);
}

.formatos .mbth {
  border: 1px solid var(--accent);
  color: var(--accent);
}

.extras {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 0;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
}

.extras li:not(:last-child)::after {
  content: '✕';
  margin: 0 14px;
  color: var(--accent);
}
</style>
