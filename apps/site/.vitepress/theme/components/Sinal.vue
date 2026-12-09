<script setup lang="ts">
/*
 * Os três sinais do teatro brasileiro, como lâmpadas de deixa. Quando a seção
 * entra na tela, as lâmpadas do sinal piscam uma vez, como quem toca a campainha.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ n: 1 | 2 | 3; label: string }>();
const el = ref<HTMLElement>();
const soou = ref(false);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        soou.value = true;
        observer?.disconnect();
      }
    },
    { threshold: 0.6 },
  );
  if (el.value) observer.observe(el.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <p ref="el" class="sinal rotulo" :class="{ soou }">
    <span class="lampadas" aria-hidden="true">
      <i v-for="i in 3" :key="i" :class="{ acesa: i <= props.n }" :style="{ '--i': i }" />
    </span>
    {{ label }}
  </p>
</template>

<style scoped>
.sinal {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  color: var(--accent);
  font-size: 0.78rem;
}

.lampadas {
  display: inline-flex;
  gap: 7px;
}

.lampadas i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #1d2028;
  box-shadow: inset 0 0 0 1px #343845;
}

.lampadas i.acesa {
  background: radial-gradient(circle at 40% 35%, #fff3d0, var(--accent) 60%, #a86a12);
  box-shadow:
    0 0 10px rgb(242 169 59 / 70%),
    0 0 24px rgb(242 169 59 / 35%);
}

.soou .lampadas i.acesa {
  animation: campainha 1.1s ease-out both;
  animation-delay: calc(var(--i) * 140ms);
}

@keyframes campainha {
  0% {
    filter: brightness(1);
  }
  20% {
    filter: brightness(2.4);
    box-shadow:
      0 0 18px rgb(255 214 130 / 95%),
      0 0 48px rgb(242 169 59 / 65%);
  }
  45% {
    filter: brightness(0.6);
  }
  70% {
    filter: brightness(1.8);
  }
  100% {
    filter: brightness(1);
  }
}
</style>
