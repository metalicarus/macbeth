<script setup lang="ts">
/*
 * O pano de boca, desenhado: cores chapadas, dobras marcadas e contorno
 * escuro, como num desenho animado. "abre" vai de 0 (fechado) a 1 (preso nos
 * laços). O pano não pula para a posição nova: vai atrás dela com um pouco
 * de peso, como tecido de verdade.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { desenhar } from '../cortina';

const props = withDefaults(defineProps<{ abre: number; peso?: number }>(), { peso: 0.12 });

const id = useId();
const t = ref(props.abre);
let quadro = 0;
let calmo = false;
const estreito = ref(false);
let tela: MediaQueryList | undefined;
const mediu = () => (estreito.value = !!tela?.matches);

function anda() {
  const alvo = props.abre;
  t.value += (alvo - t.value) * props.peso;
  if (Math.abs(alvo - t.value) < 0.001) {
    t.value = alvo;
    quadro = 0;
    return;
  }
  quadro = requestAnimationFrame(anda);
}

watch(
  () => props.abre,
  (alvo) => {
    if (calmo || document.hidden) {
      t.value = alvo;
      return;
    }
    if (!quadro) quadro = requestAnimationFrame(anda);
  },
);

onMounted(() => {
  calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  tela = matchMedia('(max-width: 640px)');
  tela.addEventListener('change', mediu);
  mediu();
  t.value = props.abre;
});

onBeforeUnmount(() => {
  cancelAnimationFrame(quadro);
  tela?.removeEventListener('change', mediu);
});

const d = computed(() => desenhar(Math.min(Math.max(t.value, 0), 1), estreito.value));

/* O laço só aparece quando o pano já está quase preso. */
const lacoVisivel = computed(() => Math.min(Math.max((t.value - 0.55) / 0.3, 0), 1));
const lacoX = computed(() => `${(d.value.laco[0] / 50) * 50.5}%`);
const lacoY = computed(() => `${d.value.laco[1]}%`);

const svg = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

/* Bambolina com festões, repetida de ponta a ponta. */
const bambolina = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='92' viewBox='0 0 160 92'>
    <path d='M-2 -2H162V30Q120 84 80 84Q40 84 -2 30Z' fill='#b11f2b' stroke='#22030a' stroke-width='3'/>
    <path d='M34 4Q50 44 64 74' stroke='#6e0d16' stroke-width='10' fill='none' stroke-linecap='round'/>
    <path d='M126 4Q110 44 96 74' stroke='#6e0d16' stroke-width='10' fill='none' stroke-linecap='round'/>
    <path d='M80 6V78' stroke='#6e0d16' stroke-width='8' fill='none' stroke-linecap='round'/>
    <path d='M16 8Q28 32 42 58M104 10Q102 44 102 66' stroke='#e65a63' stroke-width='3' fill='none' stroke-linecap='round' opacity='.75'/>
    <path d='M0 30Q40 84 80 84Q120 84 160 30' stroke='#e2b04a' stroke-width='5' fill='none'/>
    <path d='M0 30Q40 84 80 84Q120 84 160 30' stroke='#22030a' stroke-width='1.5' fill='none' transform='translate(0 3.5)'/>
    <circle cx='0' cy='30' r='8' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
    <circle cx='160' cy='30' r='8' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
    <path d='M-7 40H7L10 62H-10ZM153 40H167L170 62H150Z' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
  </svg>`,
);

/* Borla dourada no laço. */
const borla = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='34' height='78' viewBox='0 0 34 78'>
    <path d='M3 12Q17 2 31 12Q17 22 3 12Z' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
    <path d='M17 18V30' stroke='#22030a' stroke-width='2'/>
    <circle cx='17' cy='33' r='6' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
    <path d='M10 40H24L29 74H5Z' fill='#e2b04a' stroke='#22030a' stroke-width='2'/>
    <path d='M12 46V70M17 46V72M22 46V70' stroke='#a8781f' stroke-width='1.6'/>
  </svg>`,
);
</script>

<template>
  <div class="cortina" aria-hidden="true">
    <svg class="defs" width="0" height="0">
      <defs>
        <linearGradient :id="`${id}-tecido`" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#7f121c" />
          <stop offset="0.22" stop-color="#b11f2b" />
          <stop offset="0.86" stop-color="#a81d28" />
          <stop offset="1" stop-color="#6e0d16" />
        </linearGradient>
      </defs>
    </svg>

    <svg
      v-for="lado in ['esquerda', 'direita']"
      :key="lado"
      class="metade"
      :class="lado"
      viewBox="0 0 50 100"
      preserveAspectRatio="none"
    >
      <path :d="d.tecido" :fill="`url(#${id}-tecido)`" />
      <path v-for="(s, i) in d.sombras" :key="`s${i}`" :d="s" class="sombra" />
      <path v-for="(b, i) in d.brilhos" :key="`b${i}`" :d="b" class="brilho" />
      <path :d="d.borda" class="contorno" />
    </svg>

    <span class="borla esquerda" :style="{ left: lacoX, top: lacoY, opacity: lacoVisivel, backgroundImage: borla }" />
    <span class="borla direita" :style="{ right: lacoX, top: lacoY, opacity: lacoVisivel, backgroundImage: borla }" />

    <div class="bambolina" :style="{ backgroundImage: bambolina }" />
  </div>
</template>

<style scoped>
.cortina {
  position: absolute;
  inset: var(--topo, 0px) 0 0;
  pointer-events: none;
}

.defs {
  position: absolute;
}

.metade {
  position: absolute;
  top: 0;
  width: 50.5%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(8px 0 14px rgb(0 0 0 / 55%));
}

.esquerda {
  left: 0;
}

.direita {
  right: 0;
  transform: scaleX(-1);
}

.sombra {
  fill: #6e0d16;
  opacity: 0.9;
}

.brilho {
  fill: #e65a63;
  opacity: 0.6;
}

.contorno {
  fill: none;
  stroke: #22030a;
  stroke-width: 3;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.borla {
  position: absolute;
  width: 34px;
  height: 78px;
  margin-top: -14px;
  background: no-repeat center / contain;
  filter: drop-shadow(2px 4px 4px rgb(0 0 0 / 50%));
}

.borla.esquerda {
  transform: translateX(-60%) rotate(-8deg);
}

.borla.direita {
  transform: translateX(60%) scaleX(-1) rotate(-8deg);
}

.bambolina {
  position: absolute;
  inset: 0 0 auto;
  height: 92px;
  background-repeat: repeat-x;
  background-size: 160px 92px;
  filter: drop-shadow(0 8px 10px rgb(0 0 0 / 55%));
}

@media (max-width: 640px) {
  .bambolina {
    height: 69px;
    background-size: 120px 69px;
  }
}
</style>
