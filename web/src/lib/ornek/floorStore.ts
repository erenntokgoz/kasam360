// Tanıtım maketinin durumu. 3B sahne ile WebGL yokken açılan düz kat planı aynı kaynağı okur;
// böylece hangi görünüm açık olursa olsun ziyaretçi aynı kuralları görür.
// Tutarlar kuruş tamsayısıdır: ürünün kendi kuralı burada da bozulmaz.

export type TableState = 'empty' | 'open' | 'bill';

export interface MenuItem {
  name: string;
  priceCents: number;
}

export interface FloorTable {
  id: string;
  label: string;
  state: TableState;
  items: MenuItem[];
}

export interface KitchenTicket {
  tableLabel: string;
  items: MenuItem[];
  // Mutfak ekranında bekleme süresini göstermek için siparişin girildiği an.
  placedAt: number;
}

export interface FloorSnapshot {
  tables: FloorTable[];
  online: boolean;
  pendingSync: number;
  salesCents: number;
  tickets: KitchenTicket[];
  stockUsed: number;
  lastAction: string;
}

export type FloorEvent =
  | { type: 'order'; tableId: string }
  | { type: 'bill'; tableId: string }
  | { type: 'paid'; tableId: string }
  | { type: 'queued' }
  | { type: 'synced' }
  | { type: 'online'; value: boolean };

const MENU: MenuItem[] = [
  { name: 'Mercimek çorbası', priceCents: 16000 },
  { name: 'Lahmacun', priceCents: 18000 },
  { name: 'Adana kebap', priceCents: 52000 },
  { name: 'Ayran', priceCents: 6000 },
  { name: 'Künefe', priceCents: 26000 },
  { name: 'Çay', priceCents: 4000 },
  { name: 'Türk kahvesi', priceCents: 12000 },
];

// Sabit sırayla seçilir: ekran görüntüsü ve test her açılışta aynı siparişi gösterir.
const ORDER_PATTERNS: number[][] = [
  [1, 1, 3, 5],
  [0, 2, 3],
  [2, 2, 4, 5, 5],
  [6, 4],
  [0, 1, 3],
  [2, 3, 6],
];

export const STOCK_UNITS = 12;

export function orderTotalCents(items: MenuItem[]): number {
  return items.reduce((sum, item) => sum + item.priceCents, 0);
}

function describeItems(items: MenuItem[]): string {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(item.name, (counts.get(item.name) ?? 0) + 1));
  return Array.from(counts, ([name, count]) => `${count} ${name.toLocaleLowerCase('tr-TR')}`).join(', ');
}

type Listener = () => void;
type EventListener = (event: FloorEvent) => void;

export class FloorStore {
  private snapshot: FloorSnapshot;
  private listeners = new Set<Listener>();
  private eventListeners = new Set<EventListener>();
  private orderCount = 0;
  private drainTimer: number | null = null;

  constructor() {
    const tables: FloorTable[] = Array.from({ length: 6 }, (_, index) => ({
      id: `tbl_${index + 1}`,
      label: `Masa ${index + 1}`,
      state: 'empty',
      items: [],
    }));
    // Açılışta salon boş görünmesin; iki masa dolu, biri hesap bekliyor.
    tables[1] = { ...tables[1], state: 'open', items: [MENU[2], MENU[3], MENU[5]] };
    tables[4] = { ...tables[4], state: 'bill', items: [MENU[0], MENU[1], MENU[1], MENU[4]] };
    this.snapshot = {
      tables,
      online: true,
      pendingSync: 0,
      salesCents: 0,
      tickets: [{ tableLabel: tables[1].label, items: tables[1].items, placedAt: Date.now() - 6 * 60_000 }],
      stockUsed: 0,
      lastAction: 'Bir masaya dokunun: sipariş mutfağa düşer.',
    };
  }

  getSnapshot = (): FloorSnapshot => this.snapshot;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  onEvent(listener: EventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  // Masa sırayla boş, sipariş var, hesap istendi, ödendi durumlarından geçer.
  advanceTable(tableId: string): void {
    const table = this.snapshot.tables.find((candidate) => candidate.id === tableId);
    if (!table) return;
    if (table.state === 'empty') this.placeOrder(table);
    else if (table.state === 'open') this.requestBill(table);
    else this.payBill(table);
  }

  setOnline(value: boolean, instantDrain: boolean): void {
    if (this.snapshot.online === value) return;
    this.update({
      online: value,
      lastAction: value
        ? 'Bağlantı geldi. Bekleyen kayıtlar buluta gönderiliyor.'
        : 'İnternet yok. Satış sürüyor, kayıtlar bu bilgisayarda tutuluyor.',
    });
    this.emit({ type: 'online', value });
    if (value) this.drainQueue(instantDrain);
  }

  dispose(): void {
    if (this.drainTimer !== null) window.clearInterval(this.drainTimer);
    this.listeners.clear();
    this.eventListeners.clear();
  }

  private placeOrder(table: FloorTable): void {
    const pattern = ORDER_PATTERNS[this.orderCount % ORDER_PATTERNS.length];
    this.orderCount += 1;
    const items = pattern.map((index) => MENU[index]);
    const ticket: KitchenTicket = { tableLabel: table.label, items, placedAt: Date.now() };
    // Depo FIFO: her sipariş en eski partiden bir birim düşer; maket dolunca yeniden stoklanır.
    const stockUsed = (this.snapshot.stockUsed + 1) % (STOCK_UNITS + 1);
    this.update({
      tables: this.replaceTable({ ...table, state: 'open', items }),
      tickets: [ticket, ...this.snapshot.tickets].slice(0, 4),
      stockUsed,
      lastAction: `${table.label}: ${describeItems(items)} mutfağa gönderildi.`,
    });
    this.emit({ type: 'order', tableId: table.id });
    this.record();
  }

  private requestBill(table: FloorTable): void {
    this.update({
      tables: this.replaceTable({ ...table, state: 'bill' }),
      tickets: this.snapshot.tickets.filter((ticket) => ticket.tableLabel !== table.label),
      lastAction: `${table.label} hesap istiyor.`,
    });
    this.emit({ type: 'bill', tableId: table.id });
  }

  private payBill(table: FloorTable): void {
    const total = orderTotalCents(table.items);
    this.update({
      tables: this.replaceTable({ ...table, state: 'empty', items: [] }),
      salesCents: this.snapshot.salesCents + total,
      lastAction: `${table.label} ödendi, masa boşaldı.`,
    });
    this.emit({ type: 'paid', tableId: table.id });
    this.record();
  }

  // Her kayıt önce yerelde tamamlanır; bulut yalnızca bağlantı varken kuyruğu boşaltır.
  private record(): void {
    if (this.snapshot.online) {
      this.emit({ type: 'synced' });
      return;
    }
    this.update({ pendingSync: this.snapshot.pendingSync + 1 });
    this.emit({ type: 'queued' });
  }

  private drainQueue(instant: boolean): void {
    if (this.drainTimer !== null) window.clearInterval(this.drainTimer);
    if (instant) {
      for (let i = 0; i < this.snapshot.pendingSync; i += 1) this.emit({ type: 'synced' });
      this.update({ pendingSync: 0 });
      return;
    }
    this.drainTimer = window.setInterval(() => {
      if (!this.snapshot.online || this.snapshot.pendingSync === 0) {
        if (this.drainTimer !== null) window.clearInterval(this.drainTimer);
        this.drainTimer = null;
        return;
      }
      this.update({ pendingSync: this.snapshot.pendingSync - 1 });
      this.emit({ type: 'synced' });
    }, 380);
  }

  private replaceTable(next: FloorTable): FloorTable[] {
    return this.snapshot.tables.map((table) => (table.id === next.id ? next : table));
  }

  private update(patch: Partial<FloorSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private emit(event: FloorEvent): void {
    this.eventListeners.forEach((listener) => listener(event));
  }
}
