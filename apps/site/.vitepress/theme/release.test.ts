import { describe, expect, it } from 'vitest';
import { pickRelease, type ReleaseData } from './release';

const file = (name: string) => ({ name, size: 10_000_000, browser_download_url: `https://example.test/${name}` });

describe('pickRelease', () => {
  it('com sobras de outra versão na página, oferece só os arquivos da versão da release', () => {
    // Como ficou a 1.1.0: os arquivos de uma geração cancelada (1.0.0) chegaram primeiro.
    const data: ReleaseData = {
      tag_name: 'v1.1.0',
      assets: [
        'Macbeth_1.0.0_x64-setup.exe',
        'Macbeth_1.0.0_amd64.deb',
        'Macbeth-1.0.0-1.x86_64.rpm',
        'Macbeth_1.1.0_x64-setup.exe',
        'Macbeth_1.1.0_x64_en-US.msi',
        'Macbeth_1.1.0_amd64.deb',
        'Macbeth-1.1.0-1.x86_64.rpm',
        'Macbeth_1.1.0_amd64.AppImage',
        'Macbeth_1.1.0_aarch64.dmg',
        'Macbeth_1.1.0_x64.dmg',
      ].map(file),
    };
    const release = pickRelease(data);
    expect(release.version).toBe('1.1.0');
    expect(Object.fromEntries(Object.entries(release.assets).map(([seat, asset]) => [seat, asset!.name]))).toEqual({
      win: 'Macbeth_1.1.0_x64-setup.exe',
      msi: 'Macbeth_1.1.0_x64_en-US.msi',
      macArm: 'Macbeth_1.1.0_aarch64.dmg',
      macIntel: 'Macbeth_1.1.0_x64.dmg',
      deb: 'Macbeth_1.1.0_amd64.deb',
      rpm: 'Macbeth-1.1.0-1.x86_64.rpm',
      appimage: 'Macbeth_1.1.0_amd64.AppImage',
    });
  });

  it('se nenhum nome traz a versão, vale o primeiro que serve', () => {
    const release = pickRelease({ tag_name: 'v2.0.0', assets: [file('Macbeth_a_x64-setup.exe'), file('Macbeth_b_x64-setup.exe')] });
    expect(release.assets.win?.name).toBe('Macbeth_a_x64-setup.exe');
    expect(release.assets.deb).toBeUndefined();
  });
});
