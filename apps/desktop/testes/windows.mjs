/*
 * Confere o Macbeth instalado no Windows (roteiro.mjs). Roda no GitHub, pelo
 * workflow "Testar no Windows", com:
 *
 *   MACBETH_EXE   caminho do programa instalado
 *   CAPTURAS      pasta das capturas de tela
 *
 * Atenção: apaga os dados do app (preferências, recentes, cópia de
 * segurança). Não é para rodar no computador de quem usa o Macbeth.
 */
import { execFile, spawn } from 'node:child_process';
import { appendFileSync, readFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { promisify } from 'node:util';
import { ate, Janela } from './janela.mjs';
import { rodar } from './roteiro.mjs';

if (process.platform !== 'win32' || !process.env.CI) {
  console.error('Este teste apaga os dados do app e só roda nas máquinas Windows do GitHub.');
  process.exit(1);
}

const executar = promisify(execFile);
const exe = process.env.MACBETH_EXE;
const pasta = process.env.CAPTURAS;
const processo = basename(exe);
const { identifier } = JSON.parse(readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8'));

const PORTA = 9222;
// O WebView2 lê daqui os argumentos do navegador; é o que abre a porta para o teste.
const env = {
  ...process.env,
  WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PORTA} --remote-allow-origins=*`,
};

const powershell = (comando) => executar('powershell', ['-NoProfile', '-NonInteractive', '-Command', comando], { env });
const entreAspas = (texto) => `'${texto.replaceAll("'", "''")}'`;

async function aberto() {
  const { stdout } = await executar('tasklist', ['/FI', `IMAGENAME eq ${processo}`, '/FO', 'CSV', '/NH']);
  return stdout.toLowerCase().includes(processo.toLowerCase());
}

const sistema = {
  async iniciar() {
    spawn(exe, [], { env, detached: true, stdio: 'ignore' }).unref();
    return Janela.conectar(PORTA);
  },

  /** O mesmo que o Explorador faz no duplo clique. Com o app fechado, devolve a janela que abriu. */
  async abrirArquivo(arquivo) {
    const jaAberto = await aberto();
    await powershell(`Start-Process -FilePath ${entreAspas(arquivo)}`);
    return jaAberto ? null : Janela.conectar(PORTA);
  },

  /** Pede para fechar, como o X da janela; se o app não atender, encerra à força e acusa. */
  async fechar() {
    if (!(await aberto())) return;
    await executar('taskkill', ['/IM', processo]).catch(() => {});
    try {
      await ate('o app fechar', async () => !(await aberto()), 15_000);
    } catch (erro) {
      await executar('taskkill', ['/F', '/T', '/IM', processo]).catch(() => {});
      throw erro;
    }
  },

  async apagarDados() {
    for (const base of [process.env.LOCALAPPDATA, process.env.APPDATA]) {
      // O WebView2 demora um pouco para soltar os arquivos depois que o app fecha.
      rmSync(join(base, identifier), { recursive: true, force: true, maxRetries: 20, retryDelay: 500 });
    }
  },

  async capturarTela(arquivo) {
    await powershell(`
      Add-Type -AssemblyName System.Windows.Forms, System.Drawing
      $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
      $i = New-Object System.Drawing.Bitmap $b.Width, $b.Height
      [System.Drawing.Graphics]::FromImage($i).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
      $i.Save(${entreAspas(arquivo)})`);
  },
};

const { resultados, avisos } = await rodar(sistema, { pasta, documentos: join(homedir(), 'Documents') });

const falhas = resultados.filter((r) => r.falha);
if (process.env.GITHUB_STEP_SUMMARY) {
  const linhas = [
    `### ${process.env.TITULO ?? processo}: ${falhas.length ? `${falhas.length} de ${resultados.length} passos falharam` : 'tudo certo'}`,
    '',
    ...resultados.map((r) => `- ${r.falha ? '❌' : '✅'} ${r.nome}${r.falha ? `\n  \`\`\`\n  ${r.falha.replaceAll('\n', '\n  ')}\n  \`\`\`` : ''}`),
    ...(avisos.length ? ['', 'Avisos do navegador:', '', ...avisos.map((a) => `- \`${a}\``)] : []),
    '',
  ];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${linhas.join('\n')}\n`);
}
for (const aviso of avisos) console.log(`aviso  ${aviso}`);
process.exit(falhas.length ? 1 : 0);
