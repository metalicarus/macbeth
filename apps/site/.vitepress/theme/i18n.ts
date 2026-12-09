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
  second: {
    heading: string;
    intro: string;
    cue: string;
    cues: Cue[];
    extras: string[];
    /** Os textinhos das miniaturas de cada deixa. */
    mini: {
      act: string;
      direction: string;
      who: string;
      line: string;
      cutWho: string;
      cut: string;
      kept: string;
      cueLine: string;
      rehearseWho: string;
      letters: string;
      subtitle: string;
    };
  };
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
    mini: {
      act: 'Ato I',
      direction: 'Trovões.',
      who: 'Bruxa',
      line: 'Quando nos vemos',
      cutWho: 'Macbeth',
      cut: 'Se fosse feito quando é feito,',
      kept: 'seria bom que fosse feito depressa.',
      cueLine: '… esfregando as mãos.',
      rehearseWho: 'Lady M.',
      letters: 'S__, m_____ m______!',
      subtitle: 'uma tragédia',
    },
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

const en: Strings = {
  home: '/en/',
  nav: { manual: 'Manual', download: 'Download', code: 'Code', language: 'Language' },
  hero: {
    direction: 'Curtain up. A single spotlight at centre stage.',
    tagline: 'The text editor made for the theatre. Write, direct and rehearse your play from the same file.',
    cta: 'Get a ticket',
    ctaNote: 'free',
    manual: 'Read the manual',
    openHint: 'Scroll to open the curtain',
  },
  signals: ['First bell', 'Second bell', 'Third bell'],
  first: {
    heading: 'A play is not running text.',
    paragraphs: [
      'In an ordinary word processor, playwrights spend their time fighting tabs, capitalised names and indented stage directions. In Macbeth, the play is made of acts, scenes, stage directions, speeches and characters, and formatting happens on its own as you type.',
      'The same file gives you the text to read, the PDF to print, the table of who is in each scene and the actor’s rehearsal. It is free, works offline and runs on Windows, macOS and Linux.',
    ],
    excerpt: [
      { kind: 'ato', text: 'Act I', pencil: 'Enter' },
      { kind: 'cena', text: 'Scene 1', pencil: 'Enter' },
      { kind: 'rubrica', text: 'A desert place. Thunder and lightning. Enter three Witches.' },
      { kind: 'fala', who: 'First Witch', text: 'When shall we three meet again / In thunder, lightning, or in rain?', pencil: 'Tab: name to speech' },
      { kind: 'fala', who: 'Second Witch', text: 'When the hurlyburly’s done, / When the battle’s lost and won.' },
      { kind: 'fala', who: 'Third Witch', text: 'That will be ere the set of sun.', pencil: 'capitals on their own' },
    ],
  },
  second: {
    heading: 'What happens on stage.',
    intro: 'Six cues, from the first draft to the last rehearsal.',
    cue: 'Cue',
    cues: [
      { key: 'escrever', title: 'Write', text: 'Enter creates the next element, Tab moves from the name to the speech. Macbeth suggests the characters you already have and checks spelling in the play’s language.' },
      { key: 'dirigir', title: 'Direct', text: 'Cut passages without losing the text, leave notes in the margin and mark each round of changes in a revision colour, as theatre and film do.' },
      { key: 'estrutura', title: 'Structure', text: 'A table shows who speaks in each scene: how much each part works and which characters never meet.' },
      { key: 'ensaiar', title: 'Rehearse', text: 'Actors pick their character and run the text with their own lines hidden, or showing only the first letters, from the cue.' },
      { key: 'pdf', title: 'Print', text: 'A PDF with a title page, a character page and numbered pages. One version for the performance, without the cuts, and one for the director, with the cuts struck through.' },
      { key: 'arquivos', title: 'Keep', text: 'Bring the play in from Word, LibreOffice or Fountain. While you work, Macbeth keeps backup copies, and it updates itself.' },
    ],
    extras: ['Paper, light, for writing by day', 'Wings, dark, for the rehearsal room', 'Portuguese, English and Spanish', 'Free and open source'],
    mini: {
      act: 'Act I',
      direction: 'Thunder.',
      who: 'Witch',
      line: 'When shall we three',
      cutWho: 'Macbeth',
      cut: 'If it were done when ’tis done,',
      kept: 'then ’twere well it were done quickly.',
      cueLine: '… rubbing her hands.',
      rehearseWho: 'Lady M.',
      letters: 'O__, d_____ s___!',
      subtitle: 'a tragedy',
    },
  },
  third: {
    heading: 'The show begins.',
    intro: 'Pick the ticket for your computer. Admission is free.',
    booth: 'Box office',
    admission: 'Free admission',
    admitOne: 'Admit one',
    yourSeat: 'Your seat',
    version: 'Version',
    file: 'File',
    size: 'Size',
    get: 'Download',
    loading: 'checking the box office…',
    offline: 'The box office can’t be reached right now. The tickets lead to the releases page, where all the files are.',
    phone: 'Macbeth runs on a computer. Open this page there to download it.',
    allVersions: 'All versions',
    alsoMsi: 'or the .msi installer',
    systems: {
      win: { name: 'Windows', detail: 'Windows 10 and 11, 64-bit' },
      macArm: { name: 'macOS', detail: 'Apple Silicon: M1 and later' },
      macIntel: { name: 'macOS', detail: 'Mac with an Intel processor' },
      linux: { name: 'Linux', detail: 'Pick your distribution’s format', deb: 'Debian, Ubuntu, Mint', rpm: 'Fedora, openSUSE', appimage: 'Any distribution' },
    },
    unsignedTitle: 'The installers aren’t digitally signed yet, so the system warns you the first time:',
    unsigned: [
      { system: 'Windows', text: 'in the "Windows protected your PC" window, click More info and then Run anyway.' },
      { system: 'macOS', text: 'drag Macbeth to Applications. The first time, right-click it, choose Open and confirm.' },
      { system: 'Linux', text: 'the .AppImage needs permission to run: chmod +x Macbeth_*.AppImage.' },
    ],
  },
  credits: {
    title: 'Credits',
    rows: [
      { role: 'Created by', name: 'metalicarus', href: 'https://github.com/metalicarus' },
      { role: 'Licence', name: 'GNU AGPL v3, free software', href: `${repo}/blob/main/LICENSE` },
      { role: 'Code', name: 'github.com/metalicarus/macbeth', href: repo },
      { role: 'Typefaces', name: 'Young Serif, Courier Prime and IBM Plex Sans Condensed' },
      { role: 'Built with', name: 'Vue, TipTap and Tauri' },
      { role: 'Sample play', name: 'Macbeth, by William Shakespeare' },
    ],
    curtain: 'Curtain.',
  },
  manual: {
    book: 'Prompt book',
    stamp: 'Working copy',
    program: 'Programme',
    programIntro: 'The Macbeth manual, in seven parts.',
    sheet: 'Sheet',
    previous: 'Before',
    next: 'Next',
    backToStage: 'Back to the stage',
    close: 'Close',
    notFound: 'This page has left the stage.',
    notFoundText: 'The address doesn’t exist, or it has moved.',
  },
  program: [
    { part: 'prologo', numeral: 'Prologue', title: 'Getting started', link: '/en/manual/prologue' },
    { part: 'ato-1', numeral: 'Act I', title: 'The stage', link: '/en/manual/act-i' },
    { part: 'ato-2', numeral: 'Act II', title: 'Writing', link: '/en/manual/act-ii' },
    { part: 'ato-3', numeral: 'Act III', title: 'Directing', link: '/en/manual/act-iii' },
    { part: 'ato-4', numeral: 'Act IV', title: 'Structure and Rehearse', link: '/en/manual/act-iv' },
    { part: 'ato-5', numeral: 'Act V', title: 'Files and PDF', link: '/en/manual/act-v' },
    { part: 'epilogo', numeral: 'Epilogue', title: 'Look, language and shortcuts', link: '/en/manual/epilogue' },
  ],
};

const es: Strings = {
  home: '/es/',
  nav: { manual: 'Manual', download: 'Descargar', code: 'Código', language: 'Idioma' },
  hero: {
    direction: 'Se abre el telón. Un foco en el centro del escenario.',
    tagline: 'El editor de texto hecho para el teatro. Escribe, dirige y ensaya tu obra desde el mismo archivo.',
    cta: 'Sacar la entrada',
    ctaNote: 'gratis',
    manual: 'Leer el manual',
    openHint: 'Desliza para abrir el telón',
  },
  signals: ['Primera llamada', 'Segunda llamada', 'Tercera llamada'],
  first: {
    heading: 'Una obra no es un texto corrido.',
    paragraphs: [
      'En un editor común, quien escribe teatro pasa el tiempo peleando con tabulaciones, nombres en mayúsculas y sangrías de acotación. En Macbeth, la obra está hecha de actos, escenas, acotaciones, parlamentos y personajes, y el formato se aplica solo mientras escribes.',
      'Del mismo archivo salen el texto para leer, el PDF para imprimir, la tabla de quién está en cada escena y el ensayo del actor. Es gratis, funciona sin internet y corre en Windows, macOS y Linux.',
    ],
    excerpt: [
      { kind: 'ato', text: 'Acto I', pencil: 'Enter' },
      { kind: 'cena', text: 'Escena 1', pencil: 'Enter' },
      { kind: 'rubrica', text: 'Un páramo. Truenos y relámpagos. Entran tres brujas.' },
      { kind: 'fala', who: 'Primera bruja', text: '¿Cuándo volveremos a vernos las tres: con trueno, relámpago o lluvia?', pencil: 'Tab: del nombre al parlamento' },
      { kind: 'fala', who: 'Segunda bruja', text: 'Cuando acabe el alboroto, cuando la batalla se pierda y se gane.' },
      { kind: 'fala', who: 'Tercera bruja', text: 'Antes de que se ponga el sol.', pencil: 'mayúsculas solas' },
    ],
  },
  second: {
    heading: 'Lo que pasa en escena.',
    intro: 'Seis pies, del primer borrador al último ensayo.',
    cue: 'Pie',
    cues: [
      { key: 'escrever', title: 'Escribir', text: 'Enter crea el siguiente elemento, Tab pasa del nombre al parlamento. Macbeth sugiere los personajes que ya existen y corrige la ortografía en el idioma de la obra.' },
      { key: 'dirigir', title: 'Dirigir', text: 'Corta fragmentos sin perder el texto, deja notas en el margen y marca cada ronda de cambios con un color de revisión, como se hace en teatro y cine.' },
      { key: 'estrutura', title: 'Estructura', text: 'Una tabla muestra quién habla en cada escena: cuánto trabaja cada papel y qué personajes nunca se cruzan.' },
      { key: 'ensaiar', title: 'Ensayar', text: 'El actor elige su personaje y pasa el texto con sus parlamentos ocultos, o solo con las primeras letras, a partir del pie.' },
      { key: 'pdf', title: 'Imprimir', text: 'PDF con portada, página de personajes y páginas numeradas. Una versión para el espectáculo, sin los cortes, y otra para la dirección, con los cortes tachados.' },
      { key: 'arquivos', title: 'Guardar', text: 'Trae la obra desde Word, LibreOffice o Fountain. Mientras trabajas, Macbeth guarda copias de seguridad, y se actualiza solo.' },
    ],
    extras: ['Papel, claro, para escribir de día', 'Bambalinas, oscuro, para la sala de ensayo', 'Portugués, inglés y español', 'Gratis y de código abierto'],
    mini: {
      act: 'Acto I',
      direction: 'Truenos.',
      who: 'Bruja',
      line: '¿Cuándo nos vemos',
      cutWho: 'Macbeth',
      cut: 'Si estuviera hecho al hacerse,',
      kept: 'mejor sería hacerlo pronto.',
      cueLine: '… frotándose las manos.',
      rehearseWho: 'Lady M.',
      letters: '¡F____, m_____ m______!',
      subtitle: 'una tragedia',
    },
  },
  third: {
    heading: 'Empieza la función.',
    intro: 'Elige la entrada de tu ordenador. La entrada es libre.',
    booth: 'Taquilla',
    admission: 'Entrada libre',
    admitOne: 'Vale por uno',
    yourSeat: 'Tu butaca',
    version: 'Versión',
    file: 'Archivo',
    size: 'Tamaño',
    get: 'Descargar',
    loading: 'consultando la taquilla…',
    offline: 'No se pudo consultar la taquilla ahora. Las entradas llevan a la página de versiones, donde están todos los archivos.',
    phone: 'Macbeth funciona en el ordenador. Abre esta página en él para descargarlo.',
    allVersions: 'Todas las versiones',
    alsoMsi: 'o el instalador .msi',
    systems: {
      win: { name: 'Windows', detail: 'Windows 10 y 11, 64 bits' },
      macArm: { name: 'macOS', detail: 'Apple Silicon: M1 en adelante' },
      macIntel: { name: 'macOS', detail: 'Mac con procesador Intel' },
      linux: { name: 'Linux', detail: 'Elige el formato de tu distribución', deb: 'Debian, Ubuntu, Mint', rpm: 'Fedora, openSUSE', appimage: 'Cualquier distribución' },
    },
    unsignedTitle: 'Los instaladores aún no están firmados digitalmente, así que el sistema avisa la primera vez:',
    unsigned: [
      { system: 'Windows', text: 'en la ventana "Windows protegió su PC", haz clic en Más información y después en Ejecutar de todas formas.' },
      { system: 'macOS', text: 'arrastra Macbeth a Aplicaciones. La primera vez, haz clic derecho sobre él, elige Abrir y confirma.' },
      { system: 'Linux', text: 'el .AppImage necesita permiso de ejecución: chmod +x Macbeth_*.AppImage.' },
    ],
  },
  credits: {
    title: 'Ficha técnica',
    rows: [
      { role: 'Creación', name: 'metalicarus', href: 'https://github.com/metalicarus' },
      { role: 'Licencia', name: 'GNU AGPL v3, software libre', href: `${repo}/blob/main/LICENSE` },
      { role: 'Código', name: 'github.com/metalicarus/macbeth', href: repo },
      { role: 'Tipografía', name: 'Young Serif, Courier Prime e IBM Plex Sans Condensed' },
      { role: 'Construcción', name: 'Vue, TipTap y Tauri' },
      { role: 'Obra de ejemplo', name: 'Macbeth, de William Shakespeare' },
    ],
    curtain: 'Telón.',
  },
  manual: {
    book: 'Cuaderno de dirección',
    stamp: 'Copia de trabajo',
    program: 'Programa',
    programIntro: 'El manual de Macbeth, en siete partes.',
    sheet: 'Hoja',
    previous: 'Antes',
    next: 'A continuación',
    backToStage: 'Volver al escenario',
    close: 'Cerrar',
    notFound: 'Esta página salió de escena.',
    notFoundText: 'La dirección no existe o cambió de lugar.',
  },
  program: [
    { part: 'prologo', numeral: 'Prólogo', title: 'Primeros pasos', link: '/es/manual/prologo' },
    { part: 'ato-1', numeral: 'Acto I', title: 'El escenario', link: '/es/manual/acto-i' },
    { part: 'ato-2', numeral: 'Acto II', title: 'Escribir', link: '/es/manual/acto-ii' },
    { part: 'ato-3', numeral: 'Acto III', title: 'Dirigir', link: '/es/manual/acto-iii' },
    { part: 'ato-4', numeral: 'Acto IV', title: 'Estructura y Ensayar', link: '/es/manual/acto-iv' },
    { part: 'ato-5', numeral: 'Acto V', title: 'Archivos y PDF', link: '/es/manual/acto-v' },
    { part: 'epilogo', numeral: 'Epílogo', title: 'Aspecto, idioma y atajos', link: '/es/manual/epilogo' },
  ],
};

export const STRINGS: Record<string, Strings> = { root: pt, en, es };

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
