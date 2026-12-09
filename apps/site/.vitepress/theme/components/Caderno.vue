<script setup lang="ts">
/*
 * O manual, em Papel: o caderno de direção. Cada parte é uma folha da cópia
 * de trabalho, furada para o fichário, datilografada e anotada a lápis azul.
 */
import { computed, ref, watch } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';
import { PART_COLORS, stringsFor } from '../i18n';
import Fita from './Fita.vue';
import Lingua from './Lingua.vue';
import Programa from './Programa.vue';

const { localeIndex, frontmatter } = useData();
const route = useRoute();
const s = computed(() => stringsFor(localeIndex.value));

const index = computed(() => s.value.program.findIndex((p) => p.part === frontmatter.value.part));
const entry = computed(() => s.value.program[index.value]);
const previous = computed(() => (index.value > 0 ? s.value.program[index.value - 1] : undefined));
const next = computed(() => (index.value >= 0 ? s.value.program[index.value + 1] : s.value.program[0]));
const cor = computed(() => (entry.value ? PART_COLORS[entry.value.part] : 'var(--c-blue)'));

const programaAberto = ref(false);
watch(() => route.path, () => (programaAberto.value = false));
</script>

<template>
  <div class="papel caderno" :style="{ '--cor': cor }">
    <header class="barra">
      <a class="marca" :href="withBase(s.home)">Macbeth</a>
      <span class="rotulo livro">{{ s.manual.book }}</span>
      <nav class="rotulo">
        <button
          v-if="!frontmatter.programa"
          class="abre-programa"
          type="button"
          :aria-expanded="programaAberto"
          aria-controls="programa-lateral"
          @click="programaAberto = !programaAberto"
        >
          {{ s.manual.program }}
        </button>
        <a class="voltar" :href="withBase(s.home)">{{ s.manual.backToStage }}</a>
        <Lingua />
      </nav>
    </header>

    <div class="mesa" :class="{ capa: frontmatter.programa }">
      <aside v-if="!frontmatter.programa" id="programa-lateral" class="lateral" :class="{ aberto: programaAberto }">
        <Programa />
      </aside>

      <main class="folha">
        <div class="furos" aria-hidden="true" />
        <p class="rotulo cabeca-folha" aria-hidden="true">
          <span>Macbeth · {{ s.manual.book }}</span>
          <span v-if="entry">{{ s.manual.sheet }} {{ index + 1 }} / {{ s.program.length }}</span>
        </p>

        <span class="carimbo rotulo" aria-hidden="true">{{ s.manual.stamp }}</span>
        <header v-if="entry" class="titulo">
          <Fita class="x" forma="x" :cor="cor" />
          <p class="rotulo numeral">{{ entry.numeral }}</p>
          <h1>{{ entry.title }}</h1>
        </header>

        <header v-else-if="frontmatter.programa" class="titulo">
          <Fita class="x" forma="x" :cor="cor" />
          <p class="rotulo numeral">{{ s.manual.book }}</p>
          <h1>{{ frontmatter.title }}</h1>
        </header>

        <Content class="texto" />

        <Programa v-if="frontmatter.programa" grande class="programa-capa" />

        <nav v-if="previous || next" class="virar">
          <a v-if="previous" class="antes" :href="withBase(previous.link)">
            <span class="rotulo">← {{ s.manual.previous }}</span>
            <span class="nome">{{ previous.numeral }}: {{ previous.title }}</span>
          </a>
          <a v-if="next" class="depois" :href="withBase(next.link)">
            <span class="rotulo">{{ s.manual.next }} →</span>
            <span class="nome">{{ next.numeral }}: {{ next.title }}</span>
          </a>
        </nav>
      </main>
    </div>
  </div>
</template>

<style scoped>
.caderno {
  min-height: 100vh;
  background:
    var(--grain),
    var(--desk);
  background-blend-mode: soft-light, normal;
  color: var(--ink);
}

/* ---------- Barra do alto ---------- */

.barra {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px clamp(16px, 3vw, 32px);
  background: rgb(232 234 239 / 92%);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid var(--line);
}

.marca {
  font: 400 1.15rem/1 var(--font-display);
  text-decoration: none;
  color: var(--ink);
}

.livro {
  padding-left: 14px;
  border-left: 1px solid var(--line);
  color: var(--muted);
}

.barra nav {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: auto;
}

.barra nav > a,
.abre-programa {
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  text-decoration: none;
  color: var(--ink);
  background: none;
  border: 0;
  padding: 6px 0;
  cursor: pointer;
}

.barra nav > a:hover,
.abre-programa:hover {
  color: var(--accent);
}

.abre-programa {
  display: none;
}

/* ---------- Mesa: programa ao lado, folha no centro ---------- */

.mesa {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: clamp(24px, 4vw, 56px);
  width: min(1280px, 100%);
  margin: 0 auto;
  padding: 40px clamp(16px, 3vw, 40px) 100px;
}

.lateral {
  position: sticky;
  top: 90px;
  align-self: start;
  padding: 26px 22px 22px 34px;
  background: #fbfaf6;
  box-shadow:
    0 1px 0 var(--line),
    0 14px 30px -18px rgb(28 30 38 / 35%);
  transform: rotate(-0.6deg);
}

/* ---------- A folha ---------- */

.folha {
  position: relative;
  max-width: 980px;
  padding: 28px clamp(22px, 5vw, 56px) 64px clamp(30px, 7vw, 96px);
  background:
    linear-gradient(90deg, transparent 0 calc(clamp(30px, 7vw, 96px) - 18px), rgb(214 69 65 / 28%) 0 calc(clamp(30px, 7vw, 96px) - 17px), transparent 0),
    var(--grain),
    #fffdf8;
  background-blend-mode: normal, multiply, normal;
  box-shadow:
    0 1px 1px rgb(28 30 38 / 10%),
    0 28px 50px -30px rgb(28 30 38 / 45%);
}

/* Largura para as anotações a lápis na margem direita. */
@media (min-width: 1200px) {
  .folha {
    padding-right: 260px;
  }
}

/* Marca de xícara de café, que toda cópia de ensaio acaba ganhando. */
.folha::after {
  content: '';
  position: absolute;
  top: 70px;
  right: 40px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(circle, transparent 62%, rgb(150 100 40 / 9%) 64%, rgb(150 100 40 / 16%) 67%, transparent 70%);
  transform: rotate(20deg) scaleX(0.96);
  pointer-events: none;
}

.carimbo {
  position: absolute;
  top: 96px;
  right: clamp(24px, 5vw, 64px);
  padding: 6px 12px;
  border: 2.5px solid rgb(179 38 30 / 70%);
  border-radius: 3px;
  color: rgb(179 38 30 / 75%);
  font-size: 0.7rem;
  transform: rotate(-7deg);
  mix-blend-mode: multiply;
}

/* Furos do fichário na margem esquerda. */
.furos {
  position: absolute;
  inset: 0 auto 0 0;
  width: clamp(26px, 3vw, 44px);
  background: radial-gradient(circle 8px at 50% 50%, var(--desk) 96%, rgb(0 0 0 / 18%) 100%, transparent 115%) 0 60px / 100% 300px repeat-y;
  pointer-events: none;
}

.cabeca-folha {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin: 0 0 48px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
  font-size: 0.62rem;
  color: var(--muted);
}

.titulo {
  position: relative;
  margin: 0 0 40px;
}

.titulo .x {
  position: absolute;
  left: -64px;
  top: -6px;
  --fita-w: 46px;
  --fita-h: 10px;
}

.numeral {
  margin: 0;
  color: var(--cor);
  font-size: 0.8rem;
}

.titulo h1 {
  margin: 6px 0 0;
  font: 400 clamp(2.6rem, 6vw, 4.4rem) / 1 var(--font-display);
  letter-spacing: -0.02em;
}

.programa-capa {
  margin-top: 48px;
}

/* Na capa do manual, só a folha, no centro da mesa. */
.mesa.capa {
  grid-template-columns: minmax(0, 980px);
  justify-content: center;
}

/* ---------- Virar a folha ---------- */

.virar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 64px;
  padding-top: 22px;
  border-top: 3px double var(--line);
}

.virar a {
  display: grid;
  gap: 4px;
  padding: 10px 0;
  text-decoration: none;
  color: var(--ink);
}

.virar .depois {
  grid-column: 2;
  text-align: right;
}

.virar .rotulo {
  color: var(--muted);
  font-size: 0.64rem;
}

.virar .nome {
  font: 400 1.15rem/1.25 var(--font-display);
}

.virar a:hover .nome {
  color: var(--accent);
}

/* ---------- Telas estreitas: o programa vira uma folha que se abre ---------- */

@media (max-width: 960px) {
  .mesa {
    grid-template-columns: 1fr;
    padding-top: 20px;
  }

  .abre-programa {
    display: inline-block;
  }

  .lateral {
    position: fixed;
    top: 58px;
    left: 12px;
    right: 12px;
    z-index: 15;
    max-height: calc(100vh - 80px);
    overflow: auto;
    transform: none;
    display: none;
  }

  .lateral.aberto {
    display: block;
  }

  .titulo .x {
    left: -38px;
    --fita-w: 30px;
  }
}

@media (max-width: 560px) {
  .livro,
  .voltar,
  .carimbo {
    display: none;
  }

  .barra nav {
    gap: 10px;
  }

  .folha {
    padding-right: 18px;
  }
}
</style>
