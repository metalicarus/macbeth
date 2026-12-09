/*
 * Textos do tema nas três línguas. O conteúdo do manual mora nos .md; aqui
 * fica o que o tema desenha em volta: a página inicial, o programa (sumário)
 * e os rótulos do caderno de direção.
 */

export type Part = 'prologo' | 'ato-1' | 'ato-2' | 'ato-3' | 'ato-4' | 'ato-5' | 'epilogo';

export interface ProgramEntry {
  part: Part;
  numeral: string;
  title: string;
  link: string;
}

export interface Cue {
  key: 'escrever' | 'dirigir' | 'estrutura' | 'ensaiar' | 'pdf' | 'arquivos';
  title: string;
  text: string;
}

export interface Strings {
  home: string;
  nav: { manual: string; download: string; code: string; language: string };
  hero: {
    direction: string;
    tagline: string;
    cta: string;
    ctaNote: string;
    manual: string;
    openHint: string;
  };
  signals: [string, string, string];
  first: {
    heading: string;
    paragraphs: string[];
    excerpt: { kind: 'ato' | 'cena' | 'rubrica' | 'fala'; who?: string; text: string; pencil?: string }[];
  };
  second: { heading: string; intro: string; cue: string; cues: Cue[]; extras: string[] };
  third: {
    heading: string;
    intro: string;
    booth: string;
    admission: string;
    admitOne: string;
    yourSeat: string;
    version: string;
    file: string;
    size: string;
    get: string;
    loading: string;
    offline: string;
    phone: string;
    allVersions: string;
    alsoMsi: string;
    systems: {
      win: { name: string; detail: string };
      macArm: { name: string; detail: string };
      macIntel: { name: string; detail: string };
      linux: { name: string; detail: string; deb: string; rpm: string; appimage: string };
    };
    unsignedTitle: string;
    unsigned: { system: string; text: string }[];
  };
  credits: { title: string; rows: { role: string; name: string; href?: string }[]; curtain: string };
  manual: {
    book: string;
    stamp: string;
    program: string;
    programIntro: string;
    sheet: string;
    previous: string;
    next: string;
    backToStage: string;
    close: string;
    notFound: string;
    notFoundText: string;
  };
  program: ProgramEntry[];
}

const repo = 'https://github.com/metalicarus/macbeth';

const pt: Strings = {
  home: '/',
  nav: { manual: 'Manual', download: 'Baixar', code: 'Código', language: 'Língua' },
  hero: {
    direction: 'Abre o pano. Um foco no centro do palco.',
    tagline: 'O editor de texto feito para o teatro. Escreva, dirija e ensaie a sua peça a partir do mesmo arquivo.',
    cta: 'Pegar o ingresso',
    ctaNote: 'grátis',
    manual: 'Ler o manual',
    openHint: 'Role para abrir o pano',
  },
  signals: ['Primeiro sinal', 'Segundo sinal', 'Terceiro sinal'],
  first: {
    heading: 'Uma peça não é um texto corrido.',
    paragraphs: [
      'Num editor comum, quem escreve teatro passa o tempo brigando com tabulação, nome em maiúsculas e recuo de rubrica. No Macbeth, a peça é feita de atos, cenas, rubricas, falas e personagens, e a formatação acontece sozinha enquanto você digita.',
      'Do mesmo arquivo saem o texto para ler, o PDF para imprimir, a tabela de quem está em cada cena e o ensaio do ator. É gratuito, funciona sem internet e roda em Windows, macOS e Linux.',
    ],
    excerpt: [
      { kind: 'ato', text: 'Ato I', pencil: 'Enter' },
      { kind: 'cena', text: 'Cena 1', pencil: 'Enter' },
      { kind: 'rubrica', text: 'Um descampado. Trovões e relâmpagos. Entram três bruxas.' },
      { kind: 'fala', who: 'Primeira bruxa', text: 'Quando nos vemos outra vez, nós três: com trovão, relâmpago ou chuva?', pencil: 'Tab: do nome à fala' },
      { kind: 'fala', who: 'Segunda bruxa', text: 'Quando acabar o rebuliço, quando a batalha for perdida e ganha.' },
      { kind: 'fala', who: 'Terceira bruxa', text: 'Antes que o sol se ponha.', pencil: 'maiúsculas sozinhas' },
    ],
  },
  second: {
    heading: 'O que acontece em cena.',
    intro: 'Seis deixas, do primeiro rascunho ao último ensaio.',
    cue: 'Deixa',
    cues: [
      { key: 'escrever', title: 'Escrever', text: 'Enter cria o próximo elemento, Tab passa do nome à fala. O Macbeth sugere os personagens que já existem e corrige a ortografia na língua da peça.' },
      { key: 'dirigir', title: 'Dirigir', text: 'Corte trechos sem perder o texto, deixe notas na margem e marque cada rodada de mudanças numa cor de revisão, como se faz no teatro e no cinema.' },
      { key: 'estrutura', title: 'Estrutura', text: 'Uma tabela mostra quem fala em cada cena: quanto cada papel trabalha e quais personagens nunca se cruzam.' },
      { key: 'ensaiar', title: 'Ensaiar', text: 'O ator escolhe o personagem e passa o texto com as próprias falas escondidas, ou só com as primeiras letras, a partir da deixa.' },
      { key: 'pdf', title: 'Imprimir', text: 'PDF com folha de rosto, página de personagens e páginas numeradas. Uma versão para o espetáculo, sem os cortes, e outra para a direção, com os cortes riscados.' },
      { key: 'arquivos', title: 'Guardar', text: 'Traga a peça do Word, do LibreOffice ou do Fountain. Enquanto você trabalha, o Macbeth guarda cópias de segurança, e ele mesmo se atualiza.' },
    ],
    extras: ['Papel, claro, para escrever de dia', 'Coxia, escura, para a sala de ensaio', 'Português, inglês e espanhol', 'Gratuito e de código aberto'],
  },
  third: {
    heading: 'Começa o espetáculo.',
    intro: 'Escolha o ingresso do seu computador. A entrada é franca.',
    booth: 'Bilheteria',
    admission: 'Entrada franca',
    admitOne: 'Admite um',
    yourSeat: 'Seu lugar',
    version: 'Versão',
    file: 'Arquivo',
    size: 'Tamanho',
    get: 'Baixar',
    loading: 'consultando a bilheteria…',
    offline: 'Não deu para consultar a bilheteria agora. Os ingressos levam à página de versões, onde estão todos os arquivos.',
    phone: 'O Macbeth roda no computador. Abra esta página nele para baixar.',
    allVersions: 'Todas as versões',
    alsoMsi: 'ou o instalador .msi',
    systems: {
      win: { name: 'Windows', detail: 'Windows 10 e 11, 64 bits' },
      macArm: { name: 'macOS', detail: 'Apple Silicon: M1 em diante' },
      macIntel: { name: 'macOS', detail: 'Mac com processador Intel' },
      linux: { name: 'Linux', detail: 'Escolha o formato da sua distribuição', deb: 'Debian, Ubuntu, Mint', rpm: 'Fedora, openSUSE', appimage: 'Qualquer distribuição' },
    },
    unsignedTitle: 'Os instaladores ainda não são assinados. Na primeira vez, o sistema avisa:',
    unsigned: [
      { system: 'Windows', text: 'na janela "O Windows protegeu o computador", clique em Mais informações e depois em Executar assim mesmo.' },
      { system: 'macOS', text: 'arraste o Macbeth para Aplicativos. Na primeira vez, clique nele com o botão direito, escolha Abrir e confirme.' },
      { system: 'Linux', text: 'o .AppImage precisa de permissão de execução: chmod +x Macbeth_*.AppImage.' },
    ],
  },
  credits: {
    title: 'Ficha técnica',
    rows: [
      { role: 'Criação', name: 'metalicarus', href: 'https://github.com/metalicarus' },
      { role: 'Licença', name: 'GNU AGPL v3, software livre', href: `${repo}/blob/main/LICENSE` },
      { role: 'Código', name: 'github.com/metalicarus/macbeth', href: repo },
      { role: 'Tipografia', name: 'Young Serif, Courier Prime e IBM Plex Sans Condensed' },
      { role: 'Construção', name: 'Vue, TipTap e Tauri' },
      { role: 'Peça de exemplo', name: 'Macbeth, de William Shakespeare' },
    ],
    curtain: 'Cai o pano.',
  },
  manual: {
    book: 'Caderno de direção',
    stamp: 'Cópia de trabalho',
    program: 'Programa',
    programIntro: 'O manual do Macbeth, em sete partes.',
    sheet: 'Folha',
    previous: 'Antes',
    next: 'Em seguida',
    backToStage: 'Voltar ao palco',
    close: 'Fechar',
    notFound: 'Esta página saiu de cena.',
    notFoundText: 'O endereço não existe, ou mudou de lugar.',
  },
  program: [
    { part: 'prologo', numeral: 'Prólogo', title: 'Primeiros passos', link: '/manual/prologo' },
    { part: 'ato-1', numeral: 'Ato I', title: 'O palco', link: '/manual/ato-i' },
    { part: 'ato-2', numeral: 'Ato II', title: 'Escrever', link: '/manual/ato-ii' },
    { part: 'ato-3', numeral: 'Ato III', title: 'Dirigir', link: '/manual/ato-iii' },
    { part: 'ato-4', numeral: 'Ato IV', title: 'Estrutura e Ensaiar', link: '/manual/ato-iv' },
    { part: 'ato-5', numeral: 'Ato V', title: 'Arquivos e PDF', link: '/manual/ato-v' },
    { part: 'epilogo', numeral: 'Epílogo', title: 'Visual, língua e atalhos', link: '/manual/epilogo' },
  ],
};

export const STRINGS: Record<string, Strings> = { root: pt };

export function stringsFor(localeIndex: string): Strings {
  return STRINGS[localeIndex] ?? pt;
}

/** A cor de personagem que marca cada parte do manual. */
export const PART_COLORS: Record<Part, string> = {
  prologo: 'var(--c-teal)',
  'ato-1': 'var(--c-red)',
  'ato-2': 'var(--c-blue)',
  'ato-3': 'var(--c-green)',
  'ato-4': 'var(--c-yellow)',
  'ato-5': 'var(--c-magenta)',
  epilogo: 'var(--c-orange)',
};

export const REPO = repo;
export const RELEASES = `${repo}/releases/latest`;
