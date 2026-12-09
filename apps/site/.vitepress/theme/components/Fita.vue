<script setup lang="ts">
/*
 * Fita de marcação de palco, a que o contrarregra cola no chão para marcar
 * onde fica cada coisa. Em X marca um lugar; em T, uma posição; reta, um limite.
 */
withDefaults(defineProps<{ cor?: string; forma?: 'x' | 't' | 'reta' }>(), {
  cor: 'var(--c-yellow)',
  forma: 'reta',
});
</script>

<template>
  <span class="fita" :class="`fita-${forma}`" :style="{ '--fita': cor }" aria-hidden="true">
    <i />
    <i v-if="forma !== 'reta'" />
  </span>
</template>

<style scoped>
.fita {
  position: relative;
  display: inline-block;
  width: var(--fita-w, 42px);
  height: var(--fita-w, 42px);
  pointer-events: none;
}

.fita i {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 100%;
  height: var(--fita-h, 9px);
  background:
    linear-gradient(180deg, rgb(255 255 255 / 22%), transparent 40%, rgb(0 0 0 / 12%)),
    var(--fita);
  opacity: 0.92;
  /* Pontas rasgadas, como fita cortada no dente. */
  clip-path: polygon(0 8%, 3% 0, 97% 10%, 100% 0, 99% 50%, 100% 100%, 96% 88%, 2% 100%, 0 90%, 2% 50%);
  box-shadow: 0 1px 0 rgb(0 0 0 / 18%);
}

.fita-reta i {
  transform: translate(-50%, -50%) rotate(-3deg);
}

.fita-x i:nth-child(1) {
  transform: translate(-50%, -50%) rotate(45deg);
}

.fita-x i:nth-child(2) {
  transform: translate(-50%, -50%) rotate(-45deg);
}

.fita-t i:nth-child(1) {
  top: 0;
  transform: translate(-50%, 0) rotate(-1deg);
}

.fita-t i:nth-child(2) {
  top: 2px;
  width: var(--fita-h, 9px);
  height: 88%;
  transform: translateX(-50%) rotate(1deg);
  clip-path: polygon(8% 0, 92% 0, 100% 3%, 90% 50%, 100% 97%, 88% 100%, 0 98%, 10% 50%, 0 2%);
}
</style>
