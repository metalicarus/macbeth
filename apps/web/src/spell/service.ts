import { SpellEngine } from './engine';
import type { SpellRequest, SpellResponse } from './protocol';

/*
 * Atende os pedidos da janela ao corretor. Roda no worker (spell.worker.ts);
 * aqui não há nada de navegador, para poder testar no Node.
 */
export class SpellService {
  private engine: SpellEngine | null = null;
  private loadedId: string | null = null;
  /** As palavras do dicionário da peça já acrescentadas, para tirar as que saírem da lista. */
  private playWords = new Set<string>();

  /** `read` busca um arquivo de dicionário. */
  constructor(private readonly read: (url: string) => Promise<Uint8Array>) {}

  private last: Promise<unknown> = Promise.resolve();

  /**
   * Um pedido por vez, na ordem em que chegam. Carregar um dicionário demora:
   * se dois carregassem juntos (a peça vazia da abertura e logo outra, em outro
   * idioma), ficaria valendo o que terminasse por último, e não o último pedido.
   */
  handle(request: SpellRequest): Promise<SpellResponse['result']> {
    const result = this.last.then(() => this.answer(request));
    this.last = result.catch(() => {});
    return result;
  }

  private async answer(request: SpellRequest): Promise<SpellResponse['result']> {
    switch (request.type) {
      case 'load': {
        if (request.dictionary === null) {
          this.engine?.dispose();
          this.engine = null;
          this.loadedId = null;
          this.playWords = new Set();
          return true;
        }
        if (this.loadedId !== request.dictionary.id) {
          const [aff, dic] = await Promise.all([this.read(request.dictionary.aff), this.read(request.dictionary.dic)]);
          this.engine?.dispose();
          this.engine = await SpellEngine.create(aff, dic);
          this.loadedId = request.dictionary.id;
          this.playWords = new Set();
        }
        const next = new Set(request.words);
        for (const word of this.playWords) if (!next.has(word)) this.engine!.remove(word);
        for (const word of next) if (!this.playWords.has(word)) this.engine!.add(word);
        this.playWords = next;
        return true;
      }
      case 'check':
        return this.engine ? this.engine.misspelled(request.words) : [];
      case 'suggest':
        return this.engine ? this.engine.suggest(request.word) : [];
      case 'add':
        this.engine?.add(request.word);
        return true;
    }
  }
}
