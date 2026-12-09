import { describe, expect, it } from 'vitest';
import { manualUrl } from './links';

describe('manualUrl', () => {
  it('leva ao manual no site, na língua da interface', () => {
    expect(manualUrl('pt-BR')).toBe('https://metalicarus.github.io/macbeth/manual/');
    expect(manualUrl('en')).toBe('https://metalicarus.github.io/macbeth/en/manual/');
    expect(manualUrl('es')).toBe('https://metalicarus.github.io/macbeth/es/manual/');
  });

  it('usa o português para uma língua que o site não tem', () => {
    expect(manualUrl('fr')).toBe('https://metalicarus.github.io/macbeth/manual/');
  });
});
