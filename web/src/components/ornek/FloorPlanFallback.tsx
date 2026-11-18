'use client';
// WebGL açılamadığında (eski ekran kartı, kapalı donanım hızlandırma, kayıp bağlam) gösterilen düz kat planı.
// Aynı durum deposunu kullanır; masalar burada da dokunulabilir, yani tanıtımın asıl fikri kaybolmaz.
import type { FloorSnapshot } from '@/lib/ornek/floorStore';
import type { StationId } from '@/lib/ornek/stations';

interface Zone {
  id: StationId;
  label: string;
  // Maket koordinatları: x -12..12, z -8..8. Yüzdeye çevrilerek yerleştirilir.
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

const ZONES: Zone[] = [
  { id: 'depo', label: 'Depo', x1: -12, z1: -8, x2: -6, z2: -3 },
  { id: 'mutfak', label: 'Mutfak', x1: -6, z1: -8, x2: 4, z2: -3 },
  { id: 'salon', label: 'Salon', x1: -6, z1: -3, x2: 7, z2: 8 },
  { id: 'kasa', label: 'Kasa', x1: 7, z1: 2.5, x2: 12, z2: 8 },
  { id: 'kurye', label: 'Kapı ve kurye', x1: -12, z1: 3, x2: -6, z2: 8 },
];

const TABLE_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [-3, 1.2], [0.6, 1.2], [4.2, 1.2], [-3, 4.8], [0.6, 4.8], [4.2, 4.8],
];

const toX = (x: number) => ((x + 12) / 24) * 100;
const toZ = (z: number) => ((z + 8) / 16) * 100;

interface FloorPlanFallbackProps {
  snapshot: FloorSnapshot;
  station: StationId;
  onAdvanceTable: (tableId: string) => void;
}

export function FloorPlanFallback({ snapshot, station, onAdvanceTable }: FloorPlanFallbackProps) {
  return (
    <div className="o-plan" role="group" aria-label="Restoranın kat planı">
      <div className="o-plan-board">
        {ZONES.map((zone) => (
          <div
            key={zone.id}
            className="o-plan-zone"
            data-active={zone.id === station || station === 'bulut' || station === 'hero'}
            style={{
              left: `${toX(zone.x1)}%`,
              top: `${toZ(zone.z1)}%`,
              width: `${toX(zone.x2) - toX(zone.x1)}%`,
              height: `${toZ(zone.z2) - toZ(zone.z1)}%`,
            }}
          >
            <span>{zone.label}</span>
          </div>
        ))}
        {snapshot.tables.map((table, index) => {
          const [x, z] = TABLE_SPOTS[index];
          return (
            <button
              key={table.id}
              type="button"
              tabIndex={-1}
              className="o-plan-table"
              data-state={table.state}
              style={{ left: `${toX(x)}%`, top: `${toZ(z)}%` }}
              onClick={() => onAdvanceTable(table.id)}
            >
              <span className="o-num">{index + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
