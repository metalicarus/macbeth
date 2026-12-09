<script setup lang="ts">
/*
 * A luz de serviço (ghost light): lâmpada nua, numa grade, no alto de um
 * pedestal com rodinhas. Fica acesa no palco vazio quando todos vão embora.
 */
</script>

<template>
  <svg class="luz" viewBox="0 0 240 560" role="img" aria-hidden="true">
    <defs>
      <radialGradient id="luz-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff4d6" stop-opacity="0.95" />
        <stop offset="0.12" stop-color="#ffd27a" stop-opacity="0.55" />
        <stop offset="0.4" stop-color="#f2a93b" stop-opacity="0.16" />
        <stop offset="1" stop-color="#f2a93b" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="luz-bulbo" cx="45%" cy="40%" r="60%">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.45" stop-color="#fff1c4" />
        <stop offset="1" stop-color="#ffc35c" />
      </radialGradient>
      <linearGradient id="luz-metal" x1="0" x2="1">
        <stop offset="0" stop-color="#2a2d36" />
        <stop offset="0.35" stop-color="#8c8f99" />
        <stop offset="0.55" stop-color="#4a4d57" />
        <stop offset="1" stop-color="#15171d" />
      </linearGradient>
      <linearGradient id="luz-haste" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#f6c66e" stop-opacity="0.85" />
        <stop offset="0.25" stop-color="#3c3f49" stop-opacity="1" />
        <stop offset="1" stop-color="#14161c" />
      </linearGradient>
    </defs>

    <!-- O halo respira um pouco, como lâmpada de filamento. -->
    <circle class="halo" cx="120" cy="86" r="118" fill="url(#luz-halo)" />

    <!-- Fio pelo chão até a coxia. -->
    <path d="M120 540 C 150 552, 190 546, 240 553" fill="none" stroke="#1d2027" stroke-width="3" />

    <!-- Pedestal: base com três rodinhas. -->
    <ellipse cx="120" cy="534" rx="58" ry="11" fill="#14161c" />
    <ellipse cx="120" cy="530" rx="54" ry="9" fill="url(#luz-metal)" />
    <circle cx="74" cy="540" r="6" fill="#0b0c10" stroke="#3a3d47" />
    <circle cx="166" cy="540" r="6" fill="#0b0c10" stroke="#3a3d47" />
    <circle cx="120" cy="545" r="6" fill="#0b0c10" stroke="#3a3d47" />

    <!-- Haste, com a trava no meio. -->
    <rect x="115" y="124" width="10" height="404" rx="2" fill="url(#luz-haste)" />
    <rect x="110" y="318" width="20" height="16" rx="3" fill="url(#luz-metal)" />
    <rect x="128" y="322" width="14" height="5" rx="2" fill="#4a4d57" />

    <!-- Bocal. -->
    <rect x="108" y="104" width="24" height="24" rx="3" fill="url(#luz-metal)" />
    <rect x="111" y="98" width="18" height="8" fill="#5a5d66" />

    <!-- Lâmpada nua. -->
    <path class="bulbo" d="M120 34 C 146 34, 154 58, 148 74 C 143 86, 132 90, 129 99 L 111 99 C 108 90, 97 86, 92 74 C 86 58, 94 34, 120 34 Z" fill="url(#luz-bulbo)" />
    <path d="M114 96 L 117 70 L 120 78 L 123 70 L 126 96" fill="none" stroke="#c9822a" stroke-width="1.4" opacity="0.8" />

    <!-- Grade de proteção. -->
    <g fill="none" stroke="#9a9ca4" stroke-width="2" opacity="0.9">
      <path d="M108 104 C 70 84, 76 28, 120 18 C 164 28, 170 84, 132 104" />
      <path d="M112 104 C 92 80, 98 30, 120 18 C 142 30, 148 80, 128 104" />
      <path d="M120 18 L 120 30" />
      <ellipse cx="120" cy="62" rx="42" ry="8" />
    </g>
    <circle cx="120" cy="16" r="4" fill="#9a9ca4" />
  </svg>
</template>

<style scoped>
.luz {
  display: block;
  overflow: visible;
}

.halo {
  transform-origin: 120px 86px;
  animation: respira 7s ease-in-out infinite;
}

.bulbo {
  filter: drop-shadow(0 0 10px #ffd27a) drop-shadow(0 0 28px #f2a93b);
  animation: filamento 9s steps(1) infinite;
}

@keyframes respira {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.86;
    transform: scale(0.97);
  }
}

/* Um tremor raro no filamento: quase nunca, mas acontece. */
@keyframes filamento {
  0%,
  61%,
  63%,
  100% {
    opacity: 1;
  }
  62% {
    opacity: 0.78;
  }
  62.5% {
    opacity: 0.95;
  }
}
</style>
