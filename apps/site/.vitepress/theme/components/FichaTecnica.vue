<script setup lang="ts">
/*
 * Rodapé como a ficha técnica do programa da peça. No fim, o pano desce.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Strings } from '../i18n';
import Cortina from './Cortina.vue';

defineProps<{ s: Strings['credits'] }>();

const pano = ref<HTMLElement>();
const caiu = ref(false);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      caiu.value = true;
      observer?.disconnect();
    }
  }, { threshold: 0.35 });
  if (pano.value) observer.observe(pano.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <footer class="ficha">
    <div class="programa">
      <h2 class="rotulo">{{ s.title }}</h2>
      <dl>
        <div v-for="row in s.rows" :key="row.role" class="linha">
          <dt>{{ row.role }}</dt>
          <dd>
            <a v-if="row.href" :href="row.href">{{ row.name }}</a>
            <template v-else>{{ row.name }}</template>
          </dd>
        </div>
      </dl>
    </div>

    <div ref="pano" class="boca" :class="{ caiu }">
      <Cortina :abre="caiu ? 0 : 1" :peso="0.035" />
      <p class="fim">{{ s.curtain }}</p>
    </div>
  </footer>
</template>

<style scoped>
.ficha {
  position: relative;
  padding-top: 120px;
  background: #08090d;
}

.programa {
  width: min(640px, calc(100% - 40px));
  margin: 0 auto 120px;
}

.programa h2 {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 0 0 30px;
  font-size: 0.8rem;
  color: var(--accent);
}

.programa h2::before,
.programa h2::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #2a2d38;
}

dl {
  margin: 0;
}

/* Função à esquerda, nome à direita, pontilhado entre os dois. */
.linha {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 0;
}

.linha dt {
  font: 500 0.82rem/1.3 var(--font-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  white-space: nowrap;
}

.linha::after {
  content: '';
  order: 1;
  flex: 1;
  min-width: 24px;
  border-bottom: 1px dotted #3a3e4b;
  transform: translateY(-4px);
}

.linha dd {
  order: 2;
  margin: 0;
  max-width: 60%;
  text-align: right;
  font: 400 1.02rem/1.35 var(--font-display);
  color: #ece6da;
}

.linha dd a {
  text-decoration: none;
  border-bottom: 1px solid rgb(242 169 59 / 40%);
}

.linha dd a:hover {
  color: var(--accent);
}

/* A boca de cena: bambolina em cima, o pano desce quando chega aqui. */
.boca {
  position: relative;
  height: clamp(320px, 60vh, 520px);
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 100%, #1a130d, #08090d 70%);
}

.fim {
  position: absolute;
  inset: auto 0 18%;
  z-index: 3;
  margin: 0;
  text-align: center;
  font: 400 clamp(2rem, 6vw, 4rem) / 1 var(--font-display);
  color: #f6d48a;
  text-shadow:
    0 2px 0 rgb(0 0 0 / 60%),
    0 0 30px rgb(242 169 59 / 35%);
  opacity: 0;
  transition: opacity 1.2s 1.8s;
}

.caiu .fim {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .fim {
    opacity: 1;
  }
}
</style>
