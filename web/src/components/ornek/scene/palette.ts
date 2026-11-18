// Maketin renkleri. Sayfanın CSS belirteçleriyle aynı değerlerden türetilir; sahne ile metin yüzeyi
// tema değişince birlikte döner. Durum renkleri (dolu, hesap) iki temada da aynı anlamı taşır.

export type ThemeName = 'light' | 'dark';

export interface ScenePalette {
  background: string;
  plate: string;
  wall: string;
  wood: string;
  chair: string;
  clothEmpty: string;
  clothOpen: string;
  clothBill: string;
  steel: string;
  sync: string;
  street: string;
  ticket: string;
  screen: string;
  screenInk: string;
  crates: [string, string, string];
  lamp: string;
  hemiSky: string;
  hemiGround: string;
  sunIntensity: number;
  hemiIntensity: number;
  lampIntensity: number;
}

export const PALETTES: Record<ThemeName, ScenePalette> = {
  light: {
    background: '#dde2dc',
    plate: '#f1f2ee',
    wall: '#fafaf7',
    wood: '#c29767',
    chair: '#7f8c86',
    clothEmpty: '#e4e7e1',
    clothOpen: '#2e7a5e',
    clothBill: '#dfa324',
    steel: '#a9b2ad',
    sync: '#2d58d2',
    street: '#c8cdc6',
    ticket: '#ffffff',
    screen: '#18302b',
    screenInk: '#e9f1ec',
    crates: ['#8a5f37', '#b98a55', '#dcc09a'],
    lamp: '#fff1d6',
    hemiSky: '#ffffff',
    hemiGround: '#b8bdb6',
    sunIntensity: 2.2,
    hemiIntensity: 1.25,
    lampIntensity: 0,
  },
  dark: {
    background: '#15231f',
    plate: '#21332f',
    wall: '#2b403b',
    wood: '#9a744d',
    chair: '#55665f',
    clothEmpty: '#30443f',
    clothOpen: '#47b98b',
    clothBill: '#f2b63c',
    steel: '#66756f',
    sync: '#86a6ff',
    street: '#1b2a26',
    ticket: '#f4f1e6',
    screen: '#0d1a17',
    screenInk: '#d8efe4',
    crates: ['#7a5534', '#a67a4a', '#c9ab84'],
    lamp: '#ffc777',
    hemiSky: '#8fb2c2',
    hemiGround: '#1a2622',
    sunIntensity: 0.9,
    hemiIntensity: 0.95,
    lampIntensity: 5,
  },
};

export function readTheme(): ThemeName {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}
