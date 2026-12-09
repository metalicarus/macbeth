/*
 * Os arquivos da última versão, lidos da API pública do GitHub no navegador.
 * Se a API falhar (sem rede, limite de consultas), cada ingresso leva à página
 * de versões, onde estão todos os arquivos.
 */
import { RELEASES } from './i18n';

export type Seat = 'win' | 'msi' | 'macArm' | 'macIntel' | 'deb' | 'rpm' | 'appimage';
export type System = 'win' | 'macArm' | 'macIntel' | 'linux';

export interface Asset {
  url: string;
  name: string;
  size: number;
}

export interface Release {
  version: string;
  assets: Partial<Record<Seat, Asset>>;
}

const API = 'https://api.github.com/repos/metalicarus/macbeth/releases/latest';

/** Os nomes trazem a versão: Macbeth_1.0.0_x64-setup.exe, Macbeth-1.0.0-1.x86_64.rpm. */
const PATTERNS: Record<Seat, RegExp> = {
  win: /_x64-setup\.exe$/,
  msi: /\.msi$/,
  macArm: /_aarch64\.dmg$/,
  macIntel: /_x64\.dmg$/,
  deb: /\.deb$/,
  rpm: /\.rpm$/,
  appimage: /\.AppImage$/,
};

export async function fetchRelease(): Promise<Release> {
  const response = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(`GitHub respondeu ${response.status}`);
  const data = (await response.json()) as {
    tag_name: string;
    assets: { name: string; size: number; browser_download_url: string }[];
  };
  const assets: Partial<Record<Seat, Asset>> = {};
  for (const [seat, pattern] of Object.entries(PATTERNS) as [Seat, RegExp][]) {
    const found = data.assets.find((a) => pattern.test(a.name));
    if (found) assets[seat] = { url: found.browser_download_url, name: found.name, size: found.size };
  }
  return { version: data.tag_name.replace(/^v/, ''), assets };
}

export function hrefFor(release: Release | null, seat: Seat): string {
  return release?.assets[seat]?.url ?? RELEASES;
}

export function megabytes(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;
}

/**
 * Qual ingresso destacar. No Mac, o processador só aparece em alguns
 * navegadores; sem a informação, vale o Apple Silicon, que é o Mac de hoje.
 * Celular e tablet não têm ingresso: o Macbeth roda no computador.
 */
export async function detectSystem(): Promise<System | 'phone' | null> {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return 'phone';
  if (/Windows/i.test(ua)) return 'win';
  if (/Macintosh|Mac OS X/i.test(ua)) {
    if (navigator.maxTouchPoints > 1) return 'phone'; // iPad que se diz Mac
    const uaData = (navigator as Navigator & {
      userAgentData?: { getHighEntropyValues(hints: string[]): Promise<{ architecture?: string }> };
    }).userAgentData;
    try {
      const { architecture } = (await uaData?.getHighEntropyValues(['architecture'])) ?? {};
      if (architecture === 'x86') return 'macIntel';
      if (architecture === 'arm') return 'macArm';
    } catch {
      /* sem a dica, segue para a placa de vídeo */
    }
    return intelGpu() ? 'macIntel' : 'macArm';
  }
  if (/Linux|X11|CrOS/i.test(ua)) return 'linux';
  return null;
}

function intelGpu(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    return /Intel|AMD|Radeon/i.test(renderer);
  } catch {
    return false;
  }
}
