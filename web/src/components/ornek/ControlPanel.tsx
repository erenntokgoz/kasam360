'use client';
// Maketin kumandası. 3B sahneye fareyle dokunamayan (klavye, ekran okuyucu) ziyaretçi aynı işlemleri buradan yapar;
// sahne yoksa da çalışır. Masa düğmeleri durum rengini taşır, metin etiketi rengi tek başına bırakmaz.
import { formatMoney } from '@/lib/formatMoney';
import type { FloorSnapshot, TableState } from '@/lib/ornek/floorStore';

interface ControlPanelProps {
  snapshot: FloorSnapshot;
  onToggleOnline: () => void;
  onAdvanceTable: (tableId: string) => void;
}

const STATE_TEXT: Record<TableState, string> = {
  empty: 'boş',
  open: 'sipariş var',
  bill: 'hesap istendi',
};

const NEXT_ACTION: Record<TableState, string> = {
  empty: 'sipariş ekle',
  open: 'hesap iste',
  bill: 'ödemeyi al',
};

export function ControlPanel({ snapshot, onToggleOnline, onAdvanceTable }: ControlPanelProps) {
  const { online } = snapshot;
  return (
    <div className="o-panel" data-online={online}>
      <div className="o-panel-row">
        <button type="button" role="switch" aria-checked={online} className="o-switch" onClick={onToggleOnline}>
          <span className="o-switch-track" aria-hidden="true">
            <span className="o-switch-thumb" />
          </span>
          <span className="o-switch-text">
            <span>İnternet</span>
            <strong>{online ? 'Bağlı' : 'Kesildi'}</strong>
          </span>
        </button>
        <dl className="o-readout">
          <div>
            <dt>Bugünkü satış</dt>
            <dd className="o-num">{formatMoney(snapshot.salesCents)}</dd>
          </div>
          <div>
            <dt>Buluta gidecek</dt>
            <dd className="o-num">{snapshot.pendingSync} kayıt</dd>
          </div>
        </dl>
      </div>
      <div className="o-panel-row">
        <ul className="o-tables" aria-label="Masalar">
          {snapshot.tables.map((table, index) => (
            <li key={table.id}>
              <button
                type="button"
                className="o-table-button"
                data-state={table.state}
                aria-label={`${table.label}, ${STATE_TEXT[table.state]}. ${NEXT_ACTION[table.state]}`}
                onClick={() => onAdvanceTable(table.id)}
              >
                <span className="o-num">{index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="o-legend" aria-hidden="true">
          <li data-state="empty">Boş</li>
          <li data-state="open">Sipariş var</li>
          <li data-state="bill">Hesap istendi</li>
        </ul>
      </div>
      <p className="o-live" aria-live="polite">{snapshot.lastAction}</p>
    </div>
  );
}
