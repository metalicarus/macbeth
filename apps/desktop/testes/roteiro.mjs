/*
 * O que se confere no app instalado, na ordem. Os passos não conhecem o
 * sistema: `sistema` (windows.mjs) sabe iniciar o app, abrir um arquivo como
 * o duplo clique faria, fechar a janela e apagar os dados do app.
 */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { esperar } from './janela.mjs';

const FALA = 'Ninguém dorme: “Macbeth matou o sono!”';
const NOVA = 'Ação! Até amanhã, coração – e silêncio…';

/** Uma peça pequena, com acentos no texto. */
function peca() {
  return zipSync({
    'play.json': strToU8(
      JSON.stringify({
        schemaVersion: 1,
        titlePage: { title: 'Ação e reação', author: 'Teste', language: 'pt-BR' },
        characters: [{ id: 'p1', name: 'Macbeth', color: '#D64541' }],
        acts: [
          {
            id: 'a1',
            title: 'Ato I',
            scenes: [
              {
                id: 'c1',
                title: 'Cena 1',
                elements: [
                  { id: 'r1', type: 'direction', text: 'Trovão.' },
                  { id: 'f1', type: 'speech', characterId: 'p1', text: FALA },
                ],
              },
            ],
          },
        ],
      }),
    ),
  });
}

const lerPeca = (arquivo) => JSON.parse(strFromU8(unzipSync(readFileSync(arquivo))['play.json']));

const contem = (seletor, texto) => `document.querySelector(${JSON.stringify(seletor)})?.textContent.includes(${JSON.stringify(texto)})`;
const SALVA = `!!document.querySelector('.topbar .status:not(.dirty)')`;

/**
 * Roda os passos. Um que falha não impede os seguintes, a não ser o
 * primeiro: sem conversar com a janela não há o que conferir, e no lugar dos
 * outros vai um diagnóstico do sistema. Devolve o resultado de cada passo e
 * os avisos que apareceram no app.
 */
export async function rodar(sistema, { pasta, documentos }) {
  // Espaço, acento e "&" no caminho: o que mais costuma quebrar no Windows.
  const arquivo = join(documentos, 'Peças de teatro', 'Ação & reação.mbth');
  mkdirSync(pasta, { recursive: true });
  mkdirSync(dirname(arquivo), { recursive: true });
  writeFileSync(arquivo, peca());

  const resultados = [];
  const erros = [];
  const avisos = [];
  let janela = null;

  const guardarErros = () => {
    if (!janela) return;
    erros.push(...janela.erros.splice(0));
    avisos.push(...janela.avisos.splice(0));
  };

  async function fechar() {
    guardarErros();
    janela?.desligar();
    janela = null;
    await sistema.fechar();
  }

  const passo = async (nome, fazer) => {
    const numero = String(resultados.length + 1).padStart(2, '0');
    let falha = null;
    try {
      await fazer();
    } catch (erro) {
      falha = erro.message;
    }
    // A captura serve mais ainda quando o passo falhou.
    const captura = join(pasta, `${numero} ${nome.replace(/[^\p{L}\p{N} ]/gu, '')}`);
    await janela?.capturar(`${captura}.png`).catch(() => {});
    await sistema.capturarTela(`${captura} (tela).png`).catch(() => {});
    guardarErros();
    resultados.push({ nome, falha });
    console.log(`${falha ? 'FALHOU' : 'ok    '} ${numero} ${nome}${falha ? `\n       ${falha}` : ''}`);
  };

  const mostraArquivo = async () => {
    await janela.ate('o nome do arquivo na barra', contem('.topbar .file', basename(arquivo)));
    await janela.ate('a fala no editor', contem('.ProseMirror', FALA));
  };

  await passo('Primeira abertura: peça de exemplo e guia', async () => {
    janela = await sistema.iniciar();
    await janela.ate('a peça de exemplo', contem('.ProseMirror', 'When shall we three meet again'));
    await janela.ate('o guia de boas-vindas', `!!document.querySelector('.guide')`);
  });
  if (!janela) {
    const diagnostico = await sistema.diagnostico().catch((erro) => `sem diagnóstico: ${erro.message}`);
    console.log(diagnostico);
    resultados[0].falha += `\n${diagnostico}`;
    await sistema.fechar().catch(() => {});
    return { resultados, avisos };
  }

  await passo('Fechar o guia e ver o corretor ortográfico', async () => {
    await janela.tecla('Escape');
    await janela.ate('o guia fechar', `!document.querySelector('.guide')`);
    await janela.ate('palavras sublinhadas', `document.querySelectorAll('.misspelled').length > 0`);
    await esperar(2000);
    const sublinhadas = await janela.ler(`document.querySelectorAll('.misspelled').length`);
    // Na peça inteira são umas 600; milhares querem dizer dicionário da língua errada.
    if (sublinhadas > 3000) throw new Error(`${sublinhadas} palavras sublinhadas na peça de exemplo`);
  });

  await passo('Trocar o visual', async () => {
    const visual = 'document.documentElement.dataset.look';
    // O Windows escuro já abre no Coxia; aí o clique confere o caminho de volta.
    const antes = await janela.ler(visual);
    await janela.clicar('.seg-item.single, .seg-item[data-state="off"]');
    await janela.ate('o visual mudar', `${visual} !== ${JSON.stringify(antes)}`);
  });

  await passo('Duplo clique num arquivo com o app aberto', async () => {
    await sistema.abrirArquivo(arquivo);
    await mostraArquivo();
  });

  await passo('Escrever uma fala', async () => {
    await janela.clicar('.ProseMirror .el-speech:last-of-type .speech-line');
    await janela.tecla('End', { ctrl: true });
    await janela.tecla('Enter');
    await janela.digitar('Zulmira');
    await janela.tecla('Enter');
    await janela.digitar(NOVA);
    await janela.ate('a fala nova no editor', contem('.ProseMirror .el-speech:last-of-type .speech-line', NOVA));
  });

  await passo('Salvar no arquivo', async () => {
    await janela.tecla('s', { ctrl: true });
    await janela.ate('a peça ficar salva', SALVA);
    const salva = lerPeca(arquivo);
    const nomes = new Map(salva.characters.map((c) => [c.id, c.name]));
    const falas = salva.acts.flatMap((a) => a.scenes.flatMap((c) => c.elements.filter((e) => e.type === 'speech')));
    const escritas = falas.map((f) => `${nomes.get(f.characterId)}: ${f.text}`);
    const esperadas = [`Macbeth: ${FALA}`, `Zulmira: ${NOVA}`];
    if (JSON.stringify(escritas) !== JSON.stringify(esperadas)) throw new Error(`o arquivo ficou com ${JSON.stringify(escritas)}`);
  });

  await passo('Modo Estrutura', async () => {
    await janela.clicar('.mode:nth-child(2)');
    await janela.ate('a tabela com os personagens', contem('main, .app', 'Zulmira'));
    await esperar(500);
  });

  await passo('Modo Ensaiar', async () => {
    await janela.clicar('.mode:nth-child(3)');
    await janela.ate('o modo abrir', `document.querySelector('.mode:nth-child(3)').dataset.state === 'active' && !document.querySelector('.ProseMirror')?.offsetParent`);
    await esperar(500);
  });

  await passo('Fechar a janela', fechar);

  await passo('Duplo clique num arquivo com o app fechado', async () => {
    janela = await sistema.abrirArquivo(arquivo);
    await mostraArquivo();
    await janela.ate('a fala escrita antes de fechar', contem('.ProseMirror', NOVA));
  });

  await passo('Primeira abertura pelo duplo clique num arquivo', async () => {
    await fechar();
    await sistema.apagarDados();
    writeFileSync(arquivo, peca());
    janela = await sistema.abrirArquivo(arquivo);
    await janela.ate('o guia de boas-vindas', `!!document.querySelector('.guide')`);
    // Dá tempo de a peça de exemplo, se vier, tomar o lugar do arquivo.
    await esperar(3000);
    await mostraArquivo();
  });

  await passo('Nenhum erro de JavaScript no app', async () => {
    guardarErros();
    if (erros.length > 0) throw new Error([...new Set(erros)].join('\n'));
  });

  await fechar().catch(() => {});
  return { resultados, avisos: [...new Set(avisos)] };
}
