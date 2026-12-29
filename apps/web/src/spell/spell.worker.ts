/// <reference lib="webworker" />
import type { SpellRequest, SpellResponse } from './protocol';
import { SpellService } from './service';

/*
 * O corretor roda aqui, fora da janela, para que carregar o dicionário e
 * verificar uma peça longa não travem a digitação.
 */

const service = new SpellService(async (url) => new Uint8Array(await (await fetch(url)).arrayBuffer()));

self.onmessage = async (event: MessageEvent<{ id: number; request: SpellRequest }>) => {
  const { id, request } = event.data;
  try {
    self.postMessage({ id, result: await service.handle(request) } satisfies SpellResponse);
  } catch (error) {
    self.postMessage({ id, error: String(error) } satisfies SpellResponse);
  }
};
