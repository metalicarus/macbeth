<script setup lang="ts">
/*
 * Download como bilheteria: um ingresso por sistema, com serrilha e canhoto.
 * O canhoto é o botão de baixar. O ingresso do sistema de quem visita ganha
 * o carimbo "seu lugar".
 */
import { computed, onMounted, ref } from 'vue';
import { RELEASES, type Strings } from '../i18n';
import { detectSystem, fetchRelease, hrefFor, megabytes, type Release, type Seat, type System } from '../release';

const props = defineProps<{ s: Strings['third'] }>();

const release = ref<Release | null>(null);
const failed = ref(false);
const mine = ref<System | 'phone' | null>(null);

onMounted(async () => {
  detectSystem().then((system) => (mine.value = system));
  try {
    release.value = await fetchRelease();
  } catch {
    failed.value = true;
  }
});

interface Ticket {
  system: System;
  color: string;
  serial: string;
  stubs: { seat: Seat; label: string; note?: string }[];
}

const tickets = computed<Ticket[]>(() => {
  const l = props.s.systems.linux;
  return [
    { system: 'win', color: 'var(--c-blue)', serial: '000 101', stubs: [{ seat: 'win', label: '.exe' }] },
    { system: 'macArm', color: 'var(--c-magenta)', serial: '000 102', stubs: [{ seat: 'macArm', label: '.dmg' }] },
    { system: 'macIntel', color: 'var(--c-violet)', serial: '000 103', stubs: [{ seat: 'macIntel', label: '.dmg' }] },
    {
      system: 'linux',
      color: 'var(--c-yellow)',
      serial: '000 104',
      stubs: [
        { seat: 'deb', label: '.deb', note: l.deb },
        { seat: 'rpm', label: '.rpm', note: l.rpm },
        { seat: 'appimage', label: '.AppImage', note: l.appimage },
      ],
    },
  ];
});

const version = computed(() => release.value?.version ?? '…');

function fileOf(seat: Seat): string {
  return release.value?.assets[seat]?.name ?? '—';
}

function sizeOf(seat: Seat): string {
  const asset = release.value?.assets[seat];
  return asset ? megabytes(asset.size) : '—';
}
</script>

<template>
  <div class="bilheteria">
    <div class="letreiro" aria-hidden="true">
      <span>{{ s.booth }}</span>
    </div>

    <p v-if="mine === 'phone'" class="aviso">{{ s.phone }}</p>
    <p v-if="failed" class="aviso">{{ s.offline }}</p>

    <div class="ingressos">
      <article
        v-for="(t, i) in tickets"
        :key="t.system"
        class="ingresso"
        :class="{ destaque: mine === t.system, linux: t.system === 'linux' }"
        :style="{ '--cor': t.color, '--giro': `${[-1.4, 0.9, -0.6, 1.2][i]}deg` }"
      >
        <div class="papel">
          <div class="faixa rotulo" aria-hidden="true">Macbeth</div>
          <div class="corpo">
            <p class="rotulo topo">{{ s.admission }} · {{ s.admitOne }}</p>
            <h3>{{ s.systems[t.system].name }}</h3>
            <p class="detalhe">{{ s.systems[t.system].detail }}</p>
            <dl class="campos">
              <div>
                <dt class="rotulo">{{ s.version }}</dt>
                <dd>{{ version }}</dd>
              </div>
              <template v-if="t.system !== 'linux'">
                <div class="arquivo">
                  <dt class="rotulo">{{ s.file }}</dt>
                  <dd>{{ fileOf(t.stubs[0].seat) }}</dd>
                </div>
                <div>
                  <dt class="rotulo">{{ s.size }}</dt>
                  <dd>{{ sizeOf(t.stubs[0].seat) }}</dd>
                </div>
              </template>
            </dl>
            <a v-if="t.system === 'win'" class="alternativa" :href="hrefFor(release, 'msi')">{{ s.alsoMsi }}</a>
            <p class="serie" aria-hidden="true">Nº {{ t.serial }}</p>
            <span v-if="mine === t.system" class="carimbo rotulo">{{ s.yourSeat }}</span>
          </div>
          <div class="canhoto">
            <a
              v-for="stub in t.stubs"
              :key="stub.seat"
              class="destacar"
              :href="hrefFor(release, stub.seat)"
              :aria-label="`${s.get} ${s.systems[t.system].name} ${stub.label}${stub.note ? ` (${stub.note})` : ''}`"
            >
              <span v-if="t.stubs.length === 1" class="rotulo pequeno">{{ s.admitOne }}</span>
              <strong>{{ s.get }}</strong>
              <span class="formato">{{ stub.label }}</span>
              <small v-if="stub.note">{{ stub.note }}</small>
            </a>
          </div>
        </div>
      </article>
    </div>

    <p v-if="!release && !failed" class="consulta rotulo" aria-live="polite">{{ s.loading }}</p>

    <aside class="assinatura">
      <p>{{ s.unsignedTitle }}</p>
      <ul>
        <li v-for="u in s.unsigned" :key="u.system"><strong>{{ u.system }}:</strong> {{ u.text }}</li>
      </ul>
      <a class="rotulo todas" :href="RELEASES">{{ s.allVersions }} →</a>
    </aside>
  </div>
</template>

<style scoped>
.bilheteria {
  display: grid;
  gap: 40px;
}

/* Letreiro de bilheteria, com lâmpadas em volta que correm em fila. */
.letreiro {
  justify-self: start;
  position: relative;
  padding: 16px;
  border-radius: 6px;
  background:
    radial-gradient(circle, #fff0c8 0 2.5px, #f2a93b 3.5px, transparent 5px) 0 0 / 20px 20px,
    #1b1410;
  box-shadow:
    0 0 0 1px #3a2b12,
    0 0 40px rgb(242 169 59 / 18%);
  animation: fila 1.2s steps(2) infinite;
}

.letreiro span {
  display: block;
  padding: 10px 26px 12px;
  background: #0f0b08;
  border: 1px solid #3a2b12;
  font: 400 clamp(1.6rem, 4vw, 2.4rem) / 1 var(--font-display);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #ffdf9e;
  text-shadow:
    0 0 12px rgb(242 169 59 / 80%),
    0 0 32px rgb(242 169 59 / 40%);
}

@keyframes fila {
  50% {
    background-position: 10px 0, 0 0;
  }
}

.aviso,
.consulta {
  margin: 0;
  color: var(--muted);
}

.ingressos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 430px), 1fr));
  gap: 34px 30px;
}

.ingresso {
  --canhoto: 138px;
  transform: rotate(var(--giro));
  filter: drop-shadow(0 14px 22px rgb(0 0 0 / 55%));
  transition:
    transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    filter 0.35s;
}

.ingresso:hover,
.ingresso:focus-within,
.ingresso.destaque {
  transform: rotate(0deg) translateY(-6px);
}

.ingresso.destaque {
  filter: drop-shadow(0 0 28px rgb(242 169 59 / 45%)) drop-shadow(0 18px 24px rgb(0 0 0 / 60%));
}

/* Papel do ingresso: a serrilha recorta meia-lua em cima e embaixo. */
.papel {
  position: relative;
  display: grid;
  grid-template-columns: 34px 1fr var(--canhoto);
  min-height: 228px;
  color: #22201b;
  background:
    var(--grain),
    linear-gradient(100deg, #f6eedd, #ecdfc4);
  --perf: calc(100% - var(--canhoto));
  -webkit-mask:
    radial-gradient(circle 11px at var(--perf) 0, #0000 97%, #000) top / 100% 51% no-repeat,
    radial-gradient(circle 11px at var(--perf) 100%, #0000 97%, #000) bottom / 100% 51% no-repeat;
  mask:
    radial-gradient(circle 11px at var(--perf) 0, #0000 97%, #000) top / 100% 51% no-repeat,
    radial-gradient(circle 11px at var(--perf) 100%, #0000 97%, #000) bottom / 100% 51% no-repeat;
}

.faixa {
  display: grid;
  place-items: center;
  background: var(--cor);
  color: rgb(255 255 255 / 92%);
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  letter-spacing: 0.4em;
  font-size: 0.68rem;
}

.corpo {
  position: relative;
  padding: 18px 20px 16px;
  min-width: 0;
}

.topo {
  margin: 0 0 6px;
  color: #6e6656;
  font-size: 0.64rem;
}

.corpo h3 {
  margin: 0;
  font: 400 clamp(2rem, 4vw, 2.6rem) / 1 var(--font-display);
  letter-spacing: -0.01em;
}

.detalhe {
  margin: 4px 0 14px;
  font: 500 0.95rem/1.3 var(--font-label);
  color: #4d473c;
}

.campos {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 22px;
  margin: 0;
  padding-top: 10px;
  border-top: 1px dashed #b9ad94;
}

.campos dt {
  font-size: 0.58rem;
  color: #847b69;
}

.campos dd {
  margin: 2px 0 0;
  font: 700 0.86rem/1.2 var(--font-script);
  overflow-wrap: anywhere;
}

.arquivo {
  flex: 1 1 100%;
  order: 3;
}

.alternativa {
  display: inline-block;
  margin-top: 10px;
  font: 500 0.82rem/1 var(--font-label);
  color: #4d473c;
}

.serie {
  position: absolute;
  right: 16px;
  top: 16px;
  margin: 0;
  font: 400 0.7rem/1 var(--font-script);
  color: #9b917d;
}

/* Carimbo de borracha, torto, em tinta vermelha gasta. */
.carimbo {
  position: absolute;
  right: 10px;
  bottom: 18px;
  padding: 6px 10px;
  border: 3px double var(--cut);
  border-radius: 4px;
  color: var(--cut);
  font-size: 0.82rem;
  transform: rotate(-11deg);
  opacity: 0.85;
  mix-blend-mode: multiply;
}

.canhoto {
  display: grid;
  border-left: 2px dashed #b9ad94;
}

.destacar {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 2px;
  padding: 12px 8px;
  text-align: center;
  text-decoration: none;
  color: #22201b;
  transition: background 0.2s;
}

.destacar + .destacar {
  border-top: 1px dashed #b9ad94;
}

.destacar:hover,
.destacar:focus-visible {
  background: color-mix(in srgb, var(--cor) 22%, transparent);
}

.destacar:focus-visible {
  outline-offset: -4px;
  outline-color: #22201b;
}

.destacar strong {
  font: 400 1.35rem/1 var(--font-display);
}

.destacar .pequeno {
  font-size: 0.56rem;
  color: #847b69;
}

.formato {
  font: 700 0.82rem/1.2 var(--font-script);
}

.destacar small {
  font: 500 0.7rem/1.15 var(--font-label);
  color: #6e6656;
}

.linux .destacar {
  padding: 8px 8px;
}

.linux .destacar strong {
  font-size: 1rem;
}

.assinatura {
  max-width: 62ch;
  color: var(--muted);
  font-size: 0.92rem;
}

.assinatura p {
  margin: 0 0 8px;
}

.assinatura ul {
  margin: 0 0 14px;
  padding-left: 1.2em;
}

.assinatura strong {
  color: var(--ink);
}

.todas {
  color: var(--accent);
  text-decoration: none;
}

@media (max-width: 520px) {
  .ingresso {
    --canhoto: 104px;
  }

  .papel {
    grid-template-columns: 24px 1fr var(--canhoto);
  }

  .corpo {
    padding: 14px 14px 14px;
  }

  .serie {
    display: none;
  }
}
</style>
