/*
 * Zoom da página da peça (Escrever) e do texto do ensaio (Ensaiar). Só a
 * tela muda: o PDF continua igual. Cada modo guarda o seu, neste computador.
 */
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 2;
const ZOOM_STEP = 0.1;

/** O zoom um passo acima (`1`) ou abaixo (`-1`), em múltiplos de 10% e dentro dos limites. */
export function stepZoom(zoom: number, direction: 1 | -1): number {
  const next = Math.round((zoom + direction * ZOOM_STEP) * 10) / 10;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
}

/** Valor guardado (ou vindo de fora) que não é um zoom válido volta para 100%. */
export function validZoom(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= ZOOM_MIN && value <= ZOOM_MAX ? value : 1;
}

/**
 * Ctrl + rodinha (ou o gesto de pinça no touchpad, que chega como rodinha
 * com Ctrl): acumula o movimento e dá um passo a cada tanto, para a pinça
 * não disparar o zoom de uma vez.
 */
export function wheelZoom(onStep: (direction: 1 | -1) => void): (event: WheelEvent) => void {
  const THRESHOLD = 50;
  let pending = 0;
  return (event) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    pending += event.deltaY;
    while (Math.abs(pending) >= THRESHOLD) {
      onStep(pending < 0 ? 1 : -1);
      pending -= Math.sign(pending) * THRESHOLD;
    }
  };
}
