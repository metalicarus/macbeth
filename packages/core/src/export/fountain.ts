import { textWithoutCuts } from '../annotations';
import { escapeMarkup, SCENE_HEADING, TITLE_KEY } from '../fountain-syntax';
import { classifyLine } from '../lines';
import { playLanguage, type Play, type SceneElement, type Speech } from '../model';

/*
 * Escreve a peça em Fountain (fountain.io), o par da leitura em
 * import/fountain.ts:
 *
 *   folha de rosto  → Title: / Subtitle: / Author:
 *   ato             → # Ato I
 *   cena            → .Cena 1 – Uma charneca
 *   fala            → NOME, "(parentético)" e os versos abaixo
 *   rubrica         → ação, com "!" quando pareceria outra coisa
 *
 * Os trechos cortados ficam de fora, como no PDF do espetáculo. Notas,
 * revisões, cores, descrições dos personagens e dicionário também: o arquivo
 * costuma ir para outras pessoas, e o Fountain não tem lugar para eles.
 */

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** As linhas do texto que sobram sem os cortes, sem vazias no começo e no fim. */
function keptLines(element: SceneElement): string[] {
  const hasCuts = Boolean(element.cuts?.length);
  let lines = textWithoutCuts(element.text, element.cuts)
    .split(/\r\n?|\n/)
    .map((line) => line.trim());
  // O corte de um verso inteiro não deixa uma linha vazia no lugar, nem dois espaços.
  if (hasCuts) lines = lines.map(oneLine).filter(Boolean);
  while (lines.length > 0 && !lines[0]) lines.shift();
  while (lines.length > 0 && !lines.at(-1)) lines.pop();
  return lines;
}

/** Ato vazio no meio da peça continua sendo um ato: "#" sozinho. */
const actHeading = (title: string) => `# ${escapeMarkup(title)}`.trim();

/** ".Cena 1": o ponto só força a cena antes de letra ou número; senão, "##". */
function sceneHeading(title: string): string {
  const text = escapeMarkup(title);
  return /^[\p{L}\p{N}]/u.test(text) ? `.${text}` : `## ${text}`.trim();
}

function cue(name: string): string {
  const plain = /^[\p{L}\p{N}]/u.test(name) && classifyLine(name) === 'character' && !SCENE_HEADING.test(name);
  return `${plain ? '' : '@'}${escapeMarkup(name)}`;
}

function speechBlock(speech: Speech, speaker: string): string | null {
  const lines = keptLines(speech).map(escapeMarkup);
  const parenthetical = oneLine(speech.parenthetical ?? '');
  // Cortada inteira, ou ainda sem texto: não há o que dizer.
  if (lines.length === 0 && (!parenthetical || speech.cuts?.length)) return null;
  return [
    cue(speaker),
    ...(parenthetical ? [`(${escapeMarkup(parenthetical)})`] : []),
    // Linha vazia dentro da fala: dois espaços, para o diálogo não acabar ali.
    ...lines.map((line) => line || '  '),
  ].join('\n');
}

/** A linha seria lida como título, personagem, transição ou outra marca. */
function needsForce(line: string, opensFile: boolean): boolean {
  return (
    /^[!@#.=>~]/.test(line) ||
    line === line.toUpperCase() ||
    classifyLine(line) !== null ||
    SCENE_HEADING.test(line) ||
    (opensFile && TITLE_KEY.test(line))
  );
}

function directionBlock(element: SceneElement, opensFile: boolean): string | null {
  const lines = keptLines(element).filter(Boolean);
  if (lines.length === 0) return null;
  const force = lines.length > 1 || needsForce(lines[0]!, opensFile);
  return lines.map((line) => `${force ? '!' : ''}${escapeMarkup(line)}`).join('\n');
}

export function playToFountain(play: Play): string {
  const language = playLanguage(play);
  const names = new Map(play.characters.map((c) => [c.id, oneLine(c.name).toLocaleUpperCase(language)]));
  const blocks: string[] = [];

  const { title, subtitle, author } = play.titlePage;
  const cover = [
    ['Title', title],
    ['Subtitle', subtitle],
    ['Author', author],
  ].flatMap(([key, value]) => (value?.trim() ? [`${key}: ${escapeMarkup(oneLine(value))}`] : []));
  if (cover.length > 0) blocks.push(cover.join('\n'));

  play.acts.forEach((act, a) => {
    const actTitle = oneLine(act.title);
    if (actTitle || a > 0) blocks.push(actHeading(actTitle));

    act.scenes.forEach((scene, s) => {
      const sceneTitle = oneLine([scene.title, scene.place].filter(Boolean).join(' – '));
      if (sceneTitle || s > 0) blocks.push(sceneHeading(sceneTitle));

      for (const element of scene.elements) {
        const block =
          element.type === 'direction'
            ? directionBlock(element, blocks.length === 0)
            : speechBlock(element, names.get(element.characterId) || '?');
        if (block) blocks.push(block);
      }
    });
  });

  return `${blocks.join('\n\n')}\n`;
}
