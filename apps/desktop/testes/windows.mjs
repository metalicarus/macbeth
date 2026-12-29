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
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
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
/*
 * Os argumentos do navegador que abrem a porta para o teste. Nas máquinas do
 * GitHub o app roda como administrador, e aí o WebView2 (da versão 150 em
 * diante) ignora a variável de ambiente WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS
 * e o registro do usuário: só vale o registro da máquina (HKLM), que ele só
 * consulta sem a variável. Ver MicrosoftEdge/WebView2Feedback#5640.
 */
const REGISTRO = 'HKLM\\Software\\Policies\\Microsoft\\Edge\\WebView2\\AdditionalBrowserArguments';
const ARGUMENTOS = `--remote-debugging-port=${PORTA} --remote-allow-origins=*`;
/** Da mais simples à que também impede o WebView2 de baixar os próprios privilégios ao abrir. */
const VARIANTES = [ARGUMENTOS, `${ARGUMENTOS} --do-not-de-elevate`];

const env = Object.fromEntries(Object.entries(process.env).filter(([nome]) => !nome.toUpperCase().startsWith('WEBVIEW2_')));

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
      const dados = join(base, identifier);
      // O WebView2 ainda grava por uns segundos depois que o app fecha: tenta até ele soltar a pasta.
      await ate(
        `apagar ${dados}`,
        async () => {
          rmSync(dados, { recursive: true, force: true });
          return !existsSync(dados);
        },
        45_000,
      );
    }
  },

  /** Por que a janela não respondeu: o app abriu? o WebView2 recebeu a porta? algo caiu? */
  async diagnostico() {
    const { stdout } = await powershell(`
      $ErrorActionPreference = 'SilentlyContinue'
      '--- app'
      Get-Process -Name ${entreAspas(processo.replace(/\.exe$/i, ''))} | ForEach-Object { "$($_.Id) janela='$($_.MainWindowTitle)' responde=$($_.Responding)" }
      '--- WebView2 (processo principal)'
      Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" | Where-Object CommandLine -notlike '*--type=*' | ForEach-Object { $_.CommandLine }
      '--- versao do WebView2'
      (Get-ItemProperty 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}').pv
      '--- portas abertas pelo WebView2'
      $ids = (Get-Process msedgewebview2).Id
      Get-NetTCPConnection -State Listen | Where-Object OwningProcess -in $ids | ForEach-Object { "$($_.LocalAddress):$($_.LocalPort)" }
      '--- arquivo da porta'
      Get-Content "$env:LOCALAPPDATA\\${identifier}\\EBWebView\\DevToolsActivePort"
      '--- quedas de programa'
      Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Level = 2; StartTime = (Get-Date).AddMinutes(-5) } -MaxEvents 20 | Where-Object Message -notlike '*grace period*' | ForEach-Object { $_.Message }
      exit 0`);
    return stdout.replaceAll('\r', '').trim();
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

/** Fica com a primeira variante que abre a porta e apaga os rastros dessa abertura; sem nenhuma, conta o que viu. */
async function abrirPorta() {
  const vistos = [];
  for (const argumentos of VARIANTES) {
    await executar('reg', ['add', REGISTRO, '/v', processo, '/t', 'REG_SZ', '/d', argumentos, '/f']);
    spawn(exe, [], { env, detached: true, stdio: 'ignore' }).unref();
    const janela = await Janela.conectar(PORTA, 40_000).catch(() => null);
    if (!janela) vistos.push(`===== com ${argumentos}`, await sistema.diagnostico().catch((erro) => erro.message));
    janela?.desligar();
    await sistema.fechar().catch((erro) => vistos.push(erro.message));
    await sistema.apagarDados();
    if (janela) {
      console.log(`Porta aberta com ${argumentos}`);
      return null;
    }
  }
  return vistos.join('\n');
}

const semPorta = await abrirPorta();
const { resultados, avisos } = semPorta
  ? { resultados: [{ nome: 'O teste se conectar ao app', falha: semPorta }], avisos: [] }
  : await rodar(sistema, { pasta, documentos: join(homedir(), 'Documents') });
if (semPorta) console.log(semPorta);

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
// Anotação na página da execução, que se lê sem abrir o log.
const anotacao = (texto) => texto.replaceAll('%', '%25').replaceAll('\r', '').replaceAll('\n', '%0A');
for (const { nome, falha } of falhas) console.log(`::error title=${nome.replaceAll(':', ' –').replaceAll(',', ' ')}::${anotacao(falha)}`);
for (const aviso of avisos) console.log(`aviso  ${aviso}`);
process.exit(falhas.length ? 1 : 0);
