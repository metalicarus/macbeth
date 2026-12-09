<script setup lang="ts">
/*
 * A página inicial, em Coxia: abre o pano, tocam os três sinais e, no fim,
 * a ficha técnica e cai o pano. O cursor é um canhão seguidor: a luz vai atrás
 * dele com um pouco de atraso, como um operador de verdade.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData, withBase } from 'vitepress';
import { REPO, stringsFor } from '../i18n';
import Bilheteria from './Bilheteria.vue';
import Deixas from './Deixas.vue';
import FichaTecnica from './FichaTecnica.vue';
import Fita from './Fita.vue';
import Lingua from './Lingua.vue';
import PanoDeBoca from './PanoDeBoca.vue';
import Sinal from './Sinal.vue';

const { localeIndex } = useData();
const s = computed(() => stringsFor(localeIndex.value));
const manualHref = computed(() => withBase(`${s.value.home}manual/`));

const raiz = ref<HTMLElement>();
const canhaoAceso = ref(false);
const temCanhao = ref(false);

let alvo = { x: 0, y: 0 };
let atual = { x: 0, y: 0 };
let quadro = 0;

function segue(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return;
  alvo = { x: event.clientX, y: event.clientY };
  if (!canhaoAceso.value) {
    atual = { ...alvo };
    canhaoAceso.value = true;
  }
  if (!quadro) quadro = requestAnimationFrame(anda);
}

function anda() {
  atual.x += (alvo.x - atual.x) * 0.18;
  atual.y += (alvo.y - atual.y) * 0.18;
  const r = raiz.value;
  if (r) {
    r.style.setProperty('--sx', `${atual.x}px`);
    r.style.setProperty('--sy', `${atual.y}px`);
  }
  const parado = Math.abs(alvo.x - atual.x) < 0.3 && Math.abs(alvo.y - atual.y) < 0.3;
  quadro = parado ? 0 : requestAnimationFrame(anda);
}

function apaga() {
  canhaoAceso.value = false;
}

onMounted(() => {
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  temCanhao.value = fino && !calmo;
  if (!temCanhao.value) return;
  window.addEventListener('pointermove', segue, { passive: true });
  document.documentElement.addEventListener('pointerleave', apaga);
});

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', segue);
  document.documentElement.removeEventListener('pointerleave', apaga);
  cancelAnimationFrame(quadro);
});
</script>

<template>
  <div ref="raiz" class="coxia palco">
    <a class="sr-only" href="#primeiro-sinal">{{ s.signals[0] }}</a>

    <header class="cabecalho">
      <a class="marca" :href="withBase(s.home)">
        <i aria-hidden="true" />Macbeth
      </a>
      <nav class="rotulo">
        <a :href="manualHref">{{ s.nav.manual }}</a>
        <a href="#bilheteria">{{ s.nav.download }}</a>
        <a :href="REPO">{{ s.nav.code }}</a>
        <Lingua />
      </nav>
    </header>

    <main>
      <PanoDeBoca :s="s.hero" :manual-href="manualHref" />

      <section id="primeiro-sinal" class="sinal-secao">
        <Sinal :n="1" :label="s.signals[0]" />
        <div class="duas">
          <div>
            <h2>{{ s.first.heading }}</h2>
            <p v-for="p in s.first.paragraphs" :key="p" class="corrido">{{ p }}</p>
          </div>
          <figure class="folha" aria-hidden="true">
            <Fita class="fita-canto c1" cor="#e9e0c9" style="--fita-w: 70px; --fita-h: 18px" />
            <Fita class="fita-canto c2" cor="#e9e0c9" style="--fita-w: 70px; --fita-h: 18px" />
            <div v-for="(l, i) in s.first.excerpt" :key="i" class="linha-peca" :class="l.kind">
              <span v-if="l.kind === 'fala'"><b>{{ l.who }}</b> — {{ l.text }}</span>
              <span v-else-if="l.kind === 'rubrica'">({{ l.text }})</span>
              <span v-else>{{ l.text }}</span>
              <em v-if="l.pencil" class="lapis">{{ l.pencil }}</em>
            </div>
          </figure>
        </div>
      </section>

      <section id="segundo-sinal" class="sinal-secao">
        <Sinal :n="2" :label="s.signals[1]" />
        <h2>{{ s.second.heading }}</h2>
        <p class="corrido intro">{{ s.second.intro }}</p>
        <Deixas :s="s.second" />
      </section>

      <section id="bilheteria" class="sinal-secao">
        <Sinal :n="3" :label="s.signals[2]" />
        <h2>{{ s.third.heading }}</h2>
        <p class="corrido intro">{{ s.third.intro }}</p>
        <Bilheteria :s="s.third" />
      </section>
    </main>

    <FichaTecnica :s="s.credits" />

    <div v-if="temCanhao" class="canhao" :class="{ aceso: canhaoAceso }" aria-hidden="true" />
  </div>
</template>

<style scoped>
.palco {
  --sx: -999px;
  --sy: -999px;
  position: relative;
  min-height: 100vh;
  background: var(--chrome);
  color: var(--ink);
  overflow-x: clip;
}

/* Grão de película por cima de tudo. */
.palco::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  background: var(--grain);
  opacity: 0.4;
}

/* O canhão: círculo de luz com borda quase dura, como um seguidor de verdade. */
.canhao {
  position: fixed;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  background: radial-gradient(
    circle 170px at var(--sx) var(--sy),
    rgb(255 222 160 / 17%) 0,
    rgb(255 214 150 / 13%) 84%,
    rgb(255 200 120 / 5%) 94%,
    transparent 100%
  );
  mix-blend-mode: screen;
  opacity: 0;
  transition: opacity 0.6s;
}

.canhao.aceso {
  opacity: 1;
}

/* ---------- Cabeçalho ---------- */

.cabecalho {
  position: absolute;
  inset: 0 0 auto;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px clamp(16px, 4vw, 48px);
}

.marca {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font: 400 1.2rem/1 var(--font-display);
  text-decoration: none;
  color: #f1ece2;
}

.marca i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ffe3a6;
  box-shadow: 0 0 10px #f2a93b, 0 0 22px #f2a93b;
}

.cabecalho nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 4px 18px;
}

.cabecalho nav > a {
  text-decoration: none;
  color: #c3c6d2;
}

.cabecalho nav > a:hover {
  color: var(--accent);
}

/* ---------- Os três sinais ---------- */

.sinal-secao {
  position: relative;
  width: min(1180px, calc(100% - 2 * clamp(16px, 5vw, 64px)));
  margin: 0 auto;
  padding: clamp(80px, 12vw, 150px) 0 0;
}

.sinal-secao h2 {
  max-width: 18ch;
  margin: 22px 0 28px;
  font: 400 clamp(2.6rem, 6.4vw, 5.4rem) / 0.98 var(--font-display);
  letter-spacing: -0.02em;
  color: #f3ecde;
}

.corrido {
  max-width: 56ch;
  margin: 0 0 1.1em;
  font-size: 1.02rem;
  line-height: 1.7;
  color: #b9bdca;
}

.intro {
  margin-bottom: 44px;
}

.duas {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(32px, 6vw, 90px);
  align-items: start;
}

/* A folha da peça caída no palco, sob a luz de trabalho. */
.folha {
  position: relative;
  margin: 40px 0 0;
  padding: 44px clamp(130px, 15vw, 180px) 40px clamp(22px, 4vw, 44px);
  color: #1c1e26;
  background:
    var(--grain),
    linear-gradient(170deg, #fbf8f1, #efe9dc);
  font: 400 0.98rem/1.6 var(--font-script);
  transform: rotate(1.6deg);
  box-shadow:
    0 30px 60px -20px rgb(0 0 0 / 80%),
    0 0 90px rgb(242 169 59 / 10%);
}

.fita-canto {
  position: absolute;
}

.c1 {
  top: -12px;
  left: -14px;
  transform: rotate(-38deg);
}

.c2 {
  top: -12px;
  right: -14px;
  transform: rotate(36deg);
}

.linha-peca {
  position: relative;
  margin: 0 0 0.75em;
}

.linha-peca.ato,
.linha-peca.cena {
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.linha-peca.ato {
  font-weight: 700;
}

.linha-peca.rubrica {
  padding-left: 2.5em;
  font-style: italic;
  color: #555a6a;
}

.linha-peca b {
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Anotação a lápis azul, na margem. */
.lapis {
  position: absolute;
  left: calc(100% + 14px);
  top: -2px;
  width: clamp(100px, 12vw, 150px);
  padding: 1px 6px;
  font: italic 500 0.82rem/1.15 var(--font-label);
  color: #2b3cc9;
  transform: rotate(-4deg);
  border-bottom: 1.5px solid rgb(43 60 201 / 55%);
  border-radius: 0 0 40% 30%;
}

.lapis::before {
  content: '←';
  margin-right: 4px;
  font-style: normal;
}

@media (max-width: 900px) {
  .duas {
    grid-template-columns: 1fr;
  }

  .folha {
    margin: 10px 8px 0 0;
    padding-right: clamp(22px, 4vw, 44px);
  }

  .lapis {
    position: static;
    display: inline-block;
    width: auto;
    margin-left: 8px;
  }
}

@media (max-width: 640px) {
  .cabecalho {
    align-items: flex-start;
  }

  .cabecalho nav {
    gap: 0 12px;
  }
}
</style>
