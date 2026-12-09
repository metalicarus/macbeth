<script setup lang="ts">
/*
 * A abertura da página: o pano de boca fechado. Ao rolar, as duas metades
 * se recolhem para as coxias e o título aparece sob o foco, como se a luz
 * subisse. Quem pede menos movimento encontra o pano já aberto.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Strings } from '../i18n';
import Cortina from './Cortina.vue';
import Fita from './Fita.vue';

defineProps<{ s: Strings['hero']; manualHref: string }>();

/** Fresta inicial: o pano se mexe um pouco ao carregar, deixando a luz vazar. */
const FRESTA = 0.02;

const secao = ref<HTMLElement>();
const abre = ref(0);
const calmo = ref(false);
let quadro = 0;

function medir() {
  quadro = 0;
  const el = secao.value;
  if (!el) return;
  const curso = el.offsetHeight - window.innerHeight;
  const rolado = Math.min(Math.max(-el.getBoundingClientRect().top, 0), curso);
  abre.value = Math.max(FRESTA, curso > 0 ? rolado / (curso * 0.9) : 1);
}

function rolou() {
  if (!quadro) quadro = requestAnimationFrame(medir);
}

/** Quem chega pelo teclado num link escondido atrás do pano abre o pano. */
function focou() {
  const el = secao.value;
  if (!el || abre.value >= 1) return;
  window.scrollTo({ top: el.offsetTop + (el.offsetHeight - window.innerHeight) * 0.92 });
}

onMounted(() => {
  calmo.value = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo.value) {
    abre.value = 1;
    return;
  }
  medir();
  window.addEventListener('scroll', rolou, { passive: true });
  window.addEventListener('resize', rolou, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', rolou);
  window.removeEventListener('resize', rolou);
  cancelAnimationFrame(quadro);
});
</script>

<template>
  <section
    ref="secao"
    class="abertura"
    :class="{ calmo }"
    :style="{ '--abre': abre, '--luz': Math.min(Math.max((abre - 0.3) / 0.6, 0), 1) }"
    @focusin="focou"
  >
    <div class="cena">
      <div class="fundo" aria-hidden="true">
        <div class="urdimento"><i /><i /><i /><i /></div>
        <div class="chao">
          <div class="tabuas" />
          <div class="marcas">
            <Fita forma="x" cor="var(--c-red)" style="left: 22%; top: 34%" />
            <Fita forma="t" cor="var(--c-blue)" style="left: 36%; top: 66%" />
            <Fita forma="x" cor="var(--c-green)" style="left: 76%; top: 42%" />
            <Fita forma="t" cor="var(--c-magenta)" style="left: 62%; top: 74%" />
            <Fita forma="reta" cor="var(--c-yellow)" style="left: 50%; top: 90%; --fita-w: 120px" />
          </div>
        </div>
        <div class="cone" />
        <div class="poca" />
      </div>

      <div class="texto">
        <p class="rubrica">({{ s.direction }})</p>
        <h1>Macbeth</h1>
        <p class="tagline">{{ s.tagline }}</p>
        <div class="acoes">
          <a class="ingresso-cta" href="#bilheteria">
            <span>{{ s.cta }}</span>
            <small class="rotulo">{{ s.ctaNote }}</small>
          </a>
          <a class="ler" :href="manualHref">{{ s.manual }} →</a>
        </div>
      </div>

      <Cortina class="pano" :abre="abre" />
      <div class="ribalta" aria-hidden="true" />
      <div class="arco" aria-hidden="true" />
      <p v-if="!calmo" class="dica rotulo" aria-hidden="true">{{ s.openHint }} <span>↓</span></p>
      <div class="proscenio" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.abertura {
  --abre: 0;
  --luz: 0;
  position: relative;
  height: calc(100svh + 90vh);
}

.abertura.calmo {
  height: auto;
}

.cena {
  position: sticky;
  top: 0;
  display: grid;
  place-items: center;
  min-height: max(620px, 100svh);
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(180deg, #040507 0, #0a0b10 60%, #060709 100%);
}

/* ---------- Atrás do pano ---------- */

.fundo {
  position: absolute;
  inset: 0;
  z-index: -1;
}

.urdimento i {
  position: absolute;
  top: 0;
  width: 1px;
  background: linear-gradient(180deg, transparent, rgb(160 150 130 / 20%) 30%, rgb(160 150 130 / 8%));
}

.urdimento i:nth-child(1) { left: 14%; height: 62%; }
.urdimento i:nth-child(2) { left: 17%; height: 78%; }
.urdimento i:nth-child(3) { left: 83%; height: 70%; }
.urdimento i:nth-child(4) { left: 86.5%; height: 56%; }

.urdimento i::after {
  content: '';
  position: absolute;
  bottom: -14px;
  left: -5px;
  width: 11px;
  height: 16px;
  border-radius: 3px 3px 5px 5px;
  background: #1c1a17;
  box-shadow: inset 0 1px 0 #3a352d;
}

.chao {
  position: absolute;
  left: -20%;
  right: -20%;
  bottom: 0;
  height: 40%;
  perspective: 600px;
}

.tabuas,
.marcas {
  position: absolute;
  inset: 0;
  transform: rotateX(58deg);
  transform-origin: 50% 100%;
}

.tabuas {
  background:
    linear-gradient(180deg, #050608 0, transparent 30%),
    repeating-linear-gradient(90deg, rgb(0 0 0 / 55%) 0 2px, transparent 2px 96px),
    repeating-linear-gradient(0deg, rgb(0 0 0 / 35%) 0 1px, transparent 1px 380px),
    linear-gradient(180deg, #17130f, #221b14);
}

.marcas {
  opacity: 0.3;
}

.marcas .fita {
  position: absolute;
  --fita-w: 54px;
  --fita-h: 11px;
}

/* O foco que vem de cima, sobre o centro do palco. Acende com o pano. */
.cone {
  position: absolute;
  left: 50%;
  top: -4%;
  width: min(1100px, 150vw);
  height: 96%;
  transform: translateX(-50%);
  background: linear-gradient(180deg, rgb(255 228 176 / 26%), rgb(255 214 150 / 9%) 65%, transparent 100%);
  clip-path: polygon(43% 0, 57% 0, 86% 100%, 14% 100%);
  filter: blur(22px);
  opacity: calc(0.35 + var(--luz) * 0.65);
}

.poca {
  position: absolute;
  left: 50%;
  bottom: 3%;
  width: min(1000px, 140vw);
  height: 26%;
  transform: translateX(-50%);
  background: radial-gradient(ellipse 50% 50% at 50% 50%, rgb(255 216 150 / 30%), rgb(242 169 59 / 8%) 55%, transparent 74%);
  opacity: calc(0.25 + var(--luz) * 0.75);
}

/* ---------- O título, sob o foco ---------- */

.texto {
  position: relative;
  max-width: min(100% - 32px, 920px);
  padding: 90px 0 60px;
  text-align: center;
  --sobe: calc(var(--luz) * 130%);
  -webkit-mask-image: linear-gradient(to top, #000 calc(var(--sobe) - 30%), transparent var(--sobe));
  mask-image: linear-gradient(to top, #000 calc(var(--sobe) - 30%), transparent var(--sobe));
}

.rubrica {
  max-width: 46ch;
  margin: 0 auto 18px;
  font: italic 400 1rem/1.55 var(--font-script);
  color: #a3a8b8;
}

h1 {
  margin: 0;
  font: 400 clamp(4rem, 14vw, 11.5rem) / 0.86 var(--font-display);
  letter-spacing: -0.035em;
  color: #f6efe1;
  text-shadow:
    0 0 70px rgb(242 169 59 / 28%),
    0 0 2px rgb(255 240 210 / 30%);
}

.tagline {
  max-width: 36ch;
  margin: 26px auto 36px;
  font: 400 clamp(1.15rem, 2.2vw, 1.45rem) / 1.45 var(--font-display);
  color: #ddd7ca;
}

.acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px 28px;
}

/* O botão principal é um ingresso pequeno, com serrilha nas pontas. */
.ingresso-cta {
  display: inline-flex;
  align-items: baseline;
  gap: 12px;
  padding: 15px 26px 15px 24px;
  font: 400 1.2rem/1 var(--font-display);
  text-decoration: none;
  color: #1a1206;
  background: var(--accent);
  -webkit-mask:
    radial-gradient(circle 8px at 0 50%, #0000 97%, #000) left / 51% 100% no-repeat,
    radial-gradient(circle 8px at 100% 50%, #0000 97%, #000) right / 51% 100% no-repeat;
  mask:
    radial-gradient(circle 8px at 0 50%, #0000 97%, #000) left / 51% 100% no-repeat,
    radial-gradient(circle 8px at 100% 50%, #0000 97%, #000) right / 51% 100% no-repeat;
  transition: background 0.2s, transform 0.2s;
}

.ingresso-cta small {
  padding-left: 12px;
  border-left: 2px dashed rgb(26 18 6 / 45%);
  font-size: 0.66rem;
}

.ingresso-cta:hover {
  background: #ffc163;
  transform: translateY(-2px) rotate(-1deg);
}

.ler {
  font: 500 1rem/1 var(--font-label);
  letter-spacing: 0.04em;
  color: #d9d3c6;
  text-decoration: none;
  border-bottom: 1px solid #4a4d57;
  padding-bottom: 4px;
}

.ler:hover {
  color: var(--accent);
  border-color: var(--accent);
}

/* ---------- O pano ---------- */

.cena {
  --topo: 64px;
}

.pano {
  z-index: 2;
}

/* O arco da boca de cena, acima da bambolina, onde fica o menu. */
.arco {
  position: absolute;
  inset: 0 0 auto;
  z-index: 3;
  height: var(--topo);
  background: #0b0708;
  border-bottom: 3px solid #22030a;
  box-shadow: inset 0 -5px 0 #e2b04a, 0 2px 0 #22030a;
}

/* A luz da ribalta, de baixo para cima, esquentando o pano fechado. */
.ribalta {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background:
    radial-gradient(ellipse 70% 38% at 50% 104%, rgb(255 176 90 / 30%), transparent 70%),
    radial-gradient(ellipse 40% 60% at 50% 40%, rgb(255 210 170 / 7%), transparent 70%);
  mix-blend-mode: screen;
  opacity: calc(1 - var(--abre) * 1.4);
}

.dica {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 30px;
  z-index: 4;
  margin: 0;
  text-align: center;
  color: #f2cf8a;
  text-shadow: 0 1px 6px rgb(0 0 0 / 80%);
  opacity: calc(1 - var(--abre) * 2.2);
}

.dica span {
  display: inline-block;
  margin-left: 6px;
  animation: desce 1.8s ease-in-out infinite;
}

@keyframes desce {
  50% {
    transform: translateY(5px);
  }
}

/* Beira do palco: fita amarela marcando o limite. */
.proscenio {
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  height: 6px;
  background: repeating-linear-gradient(90deg, var(--c-yellow) 0 64px, transparent 64px 76px);
  opacity: 0.75;
}

@media (max-width: 640px) {
  .texto {
    max-width: calc(100% - 100px);
    padding-top: 110px;
  }
}

/* Menos movimento: o pano fica recolhido nas coxias e o título, aceso. */
@media (prefers-reduced-motion: reduce) {
  .abertura {
    height: auto;
    --abre: 1 !important;
    --luz: 1 !important;
  }

  .texto {
    -webkit-mask-image: none;
    mask-image: none;
  }
}
</style>
