/*
 * Geometria da cortina, desenhada como num desenho animado. Cada metade vive
 * num quadro de 50 × 100 (a borda de fora em x = 0, o centro do palco em
 * x = 50). Aberto, o pano fica preso num laço na lateral, com o tecido abaixo
 * do laço caindo até o chão.
 */

export type Pt = [number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lp = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, s: number): Pt {
  const u = 1 - s;
  const a = u * u * u;
  const b = 3 * u * u * s;
  const c = 3 * u * s * s;
  const d = s * s * s;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const suave = (t: number) => t * t * (3 - 2 * t);
const entre = (t: number) => Math.min(Math.max(t, 0), 1);

/*
 * Onde o pano aberto fica. O alto corre no trilho até "topo"; o meio vai até
 * o laço, na lateral; a barra cai até o chão. Em tela estreita, tudo mais
 * rente às laterais, para não cobrir o texto.
 */
const ABERTO = {
  largo: { topo: [24, 0], c1: [26, 22], c2: [16, 46], laco: [7, 57], d1: [3, 73], d2: [15, 90], barra: [12, 100] },
  estreito: { topo: [13, 0], c1: [14, 20], c2: [7, 40], laco: [3, 52], d1: [1, 70], d2: [7, 90], barra: [6, 100] },
} satisfies Record<string, Record<string, Pt>>;

/**
 * Tempo de cada parte do pano. O alto abre primeiro, puxado pelo trilho; o
 * meio vem depois; a barra, por último, arrastada. A fresta nasce em cima e
 * desce, como num pano de verdade.
 */
function tempos(t: number) {
  const alto = easeOut(entre(t / 0.55));
  const meio = suave(entre((t - 0.15) / 0.85));
  return { alto, meio, barra: meio ** 1.5 };
}

/** O laço, onde o tecido fica preso quando aberto. */
export function laco(t: number, estreito = false): Pt {
  return lp([50, 100], ABERTO[estreito ? 'estreito' : 'largo'].laco, tempos(t).meio);
}

/** A borda de dentro da metade, do alto até o chão. */
export function bordaDeDentro(t: number, estreito = false): Pt[] {
  const a = ABERTO[estreito ? 'estreito' : 'largo'];
  const { alto, meio, barra } = tempos(t);
  const topo = lp([50, 0], a.topo, alto);
  const c1 = lp([50, 33], a.c1, alto);
  const c2 = lp([50, 66], a.c2, meio);
  const p = lp([50, 100], a.laco, meio);
  const d1 = lp([50, 100], a.d1, meio);
  const d2 = lp([50, 100], a.d2, barra);
  const chao = lp([50, 100], a.barra, barra);

  const pontos: Pt[] = [];
  for (let i = 0; i <= 20; i++) pontos.push(cubic(topo, c1, c2, p, i / 20));
  for (let i = 1; i <= 10; i++) pontos.push(cubic(p, d1, d2, chao, i / 10));
  return pontos;
}

/** Uma "coluna" do tecido: u = 0 é a borda de fora, u = 1 a de dentro. */
function coluna(borda: Pt[], u: number): Pt[] {
  return borda.map(([x, y]) => [x * u, y]);
}

const f = (n: number) => n.toFixed(2);

function caminho(pontos: Pt[]): string {
  return pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
}

/** Faixa entre duas colunas, para sombra e brilho das dobras. */
function faixa(borda: Pt[], de: number, ate: number): string {
  const ida = coluna(borda, de);
  const volta = coluna(borda, ate).reverse();
  return `${caminho([...ida, ...volta])}Z`;
}

export interface Desenho {
  tecido: string;
  borda: string;
  sombras: string[];
  brilhos: string[];
  laco: Pt;
}

const DOBRAS = 6;

export function desenhar(t: number, estreito = false): Desenho {
  const borda = bordaDeDentro(t, estreito);
  const tecido = `M0 0${borda.map(([x, y]) => `L${f(x)} ${f(y)}`).join('')}L0 100Z`;
  const sombras: string[] = [];
  const brilhos: string[] = [];
  for (let j = 0; j < DOBRAS; j++) {
    sombras.push(faixa(borda, (j + 0.42) / DOBRAS, (j + 0.86) / DOBRAS));
    brilhos.push(faixa(borda, (j + 0.06) / DOBRAS, (j + 0.16) / DOBRAS));
  }
  return { tecido, borda: caminho(borda), sombras, brilhos, laco: laco(t, estreito) };
}
