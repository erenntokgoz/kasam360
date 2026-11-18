// Maketin içindeki iki ekran (mutfak ekranı ve kasa) gerçek veriyle çizilir; ziyaretçi masaya dokunduğunda
// mutfak ekranına düşen fiş, aşağıdaki paneldeki kayıtla aynıdır. Tuval dokusu yalnızca durum değişince yenilenir.
import * as THREE from 'three';
import { formatMoney } from '@/lib/formatMoney';
import { orderTotalCents, type FloorSnapshot, type MenuItem } from '@/lib/ornek/floorStore';
import type { ScenePalette } from './palette';

export interface ScreenSurface {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

export function createSurface(width: number, height: number): ScreenSurface | null {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, context, texture };
}

function groupItems(items: MenuItem[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(item.name, (counts.get(item.name) ?? 0) + 1));
  return Array.from(counts);
}

function clock(now: number): string {
  return new Date(now).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function drawKitchen(surface: ScreenSurface, snapshot: FloorSnapshot, palette: ScenePalette, font: string, now: number): void {
  const { context: c, canvas } = surface;
  c.fillStyle = palette.screen;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = palette.screenInk;
  c.font = `600 34px ${font}`;
  c.textBaseline = 'top';
  c.fillText('Mutfak', 32, 26);
  c.textAlign = 'right';
  c.fillText(clock(now), canvas.width - 32, 26);
  c.textAlign = 'left';

  const tickets = snapshot.tickets;
  if (tickets.length === 0) {
    c.globalAlpha = 0.6;
    c.font = `500 30px ${font}`;
    c.fillText('Bekleyen sipariş yok', 32, 120);
    c.globalAlpha = 1;
    surface.texture.needsUpdate = true;
    return;
  }
  const gap = 18;
  const width = (canvas.width - 64 - gap * 3) / 4;
  tickets.forEach((ticket, index) => {
    const x = 32 + index * (width + gap);
    const minutes = Math.max(0, Math.floor((now - ticket.placedAt) / 60_000));
    const late = minutes >= 5;
    c.fillStyle = late ? palette.clothBill : palette.clothOpen;
    c.fillRect(x, 92, width, 58);
    c.fillStyle = palette.screen;
    c.font = `700 28px ${font}`;
    c.fillText(ticket.tableLabel, x + 16, 106);
    c.textAlign = 'right';
    c.fillText(`${minutes} dk`, x + width - 16, 106);
    c.textAlign = 'left';
    c.fillStyle = 'rgba(255,255,255,0.06)';
    c.fillRect(x, 150, width, canvas.height - 190);
    c.fillStyle = palette.screenInk;
    c.font = `500 25px ${font}`;
    groupItems(ticket.items).forEach(([name, count], line) => {
      c.fillText(`${count}  ${name}`, x + 16, 172 + line * 40, width - 28);
    });
  });
  surface.texture.needsUpdate = true;
}

function row(c: CanvasRenderingContext2D, label: string, value: string, y: number, width: number): void {
  c.textAlign = 'left';
  c.fillText(label, 36, y);
  c.textAlign = 'right';
  c.fillText(value, width - 36, y);
  c.textAlign = 'left';
}

export function drawTerminal(surface: ScreenSurface, snapshot: FloorSnapshot, palette: ScenePalette, font: string): void {
  const { context: c, canvas } = surface;
  c.fillStyle = palette.screen;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.textBaseline = 'top';
  c.fillStyle = snapshot.online ? palette.clothOpen : palette.clothBill;
  c.fillRect(0, 0, canvas.width, 54);
  c.fillStyle = palette.screen;
  c.font = `700 26px ${font}`;
  c.fillText(snapshot.online ? 'Bağlı, kayıtlar bulutta' : 'İnternet yok, yerel kayıt', 36, 14);
  c.fillStyle = palette.screenInk;

  const billTable = snapshot.tables.find((table) => table.state === 'bill');
  if (billTable) {
    // Bölünmüş ödeme örneği tamsayı kuruşla hesaplanır; kalan, toplamdan çıkarılarak bulunur.
    const total = orderTotalCents(billTable.items);
    const card = Math.floor(total / 200) * 100;
    const mealCard = Math.floor(total / 400) * 100;
    c.font = `600 34px ${font}`;
    row(c, billTable.label, formatMoney(total), 84, canvas.width);
    c.font = `500 28px ${font}`;
    row(c, 'Kart', formatMoney(card), 150, canvas.width);
    row(c, 'Yemek kartı', formatMoney(mealCard), 196, canvas.width);
    c.fillStyle = palette.clothBill;
    c.font = `700 30px ${font}`;
    row(c, 'Kalan', formatMoney(total - card - mealCard), 256, canvas.width);
  } else {
    c.font = `500 28px ${font}`;
    row(c, 'Bugünkü satış', formatMoney(snapshot.salesCents), 96, canvas.width);
    row(c, 'Gönderilecek kayıt', String(snapshot.pendingSync), 150, canvas.width);
  }
  surface.texture.needsUpdate = true;
}
