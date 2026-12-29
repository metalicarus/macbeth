/*
 * Conversa com a janela do app pelo protocolo de depuração do Chromium, o
 * motor do WebView2 (Windows). Teclas e cliques chegam como os de uma pessoa.
 */
import { writeFileSync } from 'node:fs';

export const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Repete `tentar` até ele devolver algo verdadeiro; passado o prazo, falha dizendo o que faltou. */
export async function ate(descricao, tentar, prazo = 20_000) {
  const fim = Date.now() + prazo;
  let motivo = '';
  while (Date.now() < fim) {
    try {
      const valor = await tentar();
      if (valor) return valor;
      motivo = '';
    } catch (erro) {
      motivo = ` (${erro.message})`;
    }
    await esperar(200);
  }
  throw new Error(`Esperei ${prazo / 1000} s e não aconteceu: ${descricao}${motivo}`);
}

const TECLAS = {
  Enter: { code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Escape: { code: 'Escape', windowsVirtualKeyCode: 27 },
  End: { code: 'End', windowsVirtualKeyCode: 35 },
  s: { code: 'KeyS', windowsVirtualKeyCode: 83 },
};
const CTRL = 2;

export class Janela {
  /** Erros de JavaScript que o app deixou escapar, desde que a janela abriu. */
  erros = [];
  /** Outros avisos de erro do navegador (rede, política de segurança). */
  avisos = [];
  #socket;
  #proximo = 1;
  #pedidos = new Map();

  static async conectar(porta, prazo = 60_000) {
    const url = await ate(
      'a janela do app abrir',
      async () => {
        const alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json();
        return alvos.find((alvo) => alvo.type === 'page' && !/^(about|devtools|chrome):/.test(alvo.url))?.webSocketDebuggerUrl;
      },
      prazo,
    );
    const janela = new Janela();
    await janela.#abrir(url);
    await janela.enviar('Runtime.enable');
    await janela.enviar('Log.enable');
    return janela;
  }

  #abrir(url) {
    this.#socket = new WebSocket(url);
    this.#socket.addEventListener('message', ({ data }) => this.#receber(JSON.parse(data)));
    this.#socket.addEventListener('close', () => {
      for (const { reject } of this.#pedidos.values()) reject(new Error('a janela fechou'));
      this.#pedidos.clear();
    });
    return new Promise((resolve, reject) => {
      this.#socket.addEventListener('open', resolve, { once: true });
      this.#socket.addEventListener('error', () => reject(new Error('sem conexão com a janela')), { once: true });
    });
  }

  #receber({ id, result, error, method, params }) {
    if (id) {
      const pedido = this.#pedidos.get(id);
      this.#pedidos.delete(id);
      if (error) pedido?.reject(new Error(error.message));
      else pedido?.resolve(result);
    } else if (method === 'Runtime.exceptionThrown') {
      const { exception, text } = params.exceptionDetails;
      this.erros.push(exception?.description ?? text);
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      this.avisos.push([params.entry.text, params.entry.url].filter(Boolean).join(' '));
    }
  }

  enviar(method, params = {}) {
    if (this.#socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('a janela fechou'));
    const id = this.#proximo++;
    return new Promise((resolve, reject) => {
      this.#pedidos.set(id, { resolve, reject });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }

  /** O valor de uma expressão JavaScript avaliada na página. */
  async ler(expressao) {
    const { result, exceptionDetails } = await this.enviar('Runtime.evaluate', {
      expression: expressao,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  ate(descricao, expressao, prazo) {
    return ate(descricao, () => this.ler(expressao), prazo);
  }

  async clicar(seletor) {
    const ponto = await this.ate(
      `aparecer ${seletor}`,
      `(() => {
        const e = document.querySelector(${JSON.stringify(seletor)});
        if (!e) return null;
        e.scrollIntoView({ block: 'center' });
        const r = e.getBoundingClientRect();
        return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
      })()`,
    );
    for (const type of ['mousePressed', 'mouseReleased']) {
      await this.enviar('Input.dispatchMouseEvent', { type, ...ponto, button: 'left', clickCount: 1 });
    }
    // Ritmo de gente: o editor acerta o cursor um instante depois do clique.
    await esperar(300);
  }

  async tecla(key, { ctrl = false } = {}) {
    const { text, ...dados } = TECLAS[key];
    const evento = { key, ...dados, modifiers: ctrl ? CTRL : 0 };
    const comTexto = text && !ctrl;
    await this.enviar('Input.dispatchKeyEvent', { type: comTexto ? 'keyDown' : 'rawKeyDown', ...evento, ...(comTexto ? { text } : {}) });
    await this.enviar('Input.dispatchKeyEvent', { type: 'keyUp', ...evento });
    await esperar(100);
  }

  /** Digita letra por letra. */
  async digitar(texto) {
    for (const letra of texto) await this.enviar('Input.insertText', { text: letra });
  }

  async capturar(arquivo) {
    const { data } = await this.enviar('Page.captureScreenshot', { format: 'png' });
    writeFileSync(arquivo, Buffer.from(data, 'base64'));
  }

  desligar() {
    this.#socket.close();
  }
}
