import { validatePlay, type Play } from '@macbeth/core';

/**
 * A peça de exemplo: Macbeth inteira, em inglês, no texto do Moby
 * Shakespeare (domínio público, como publicado em shakespeare.mit.edu),
 * convertida para atos, cenas, rubricas e falas. Fica num pedaço à parte do
 * app, carregado só quando a peça é aberta.
 */
export async function examplePlay(): Promise<Play> {
  const { default: data } = await import('./macbeth.json');
  // Cópia: quem edita a peça aberta não pode alterar o módulo importado.
  return validatePlay(structuredClone(data));
}
