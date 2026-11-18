import type { ReactNode } from 'react';

// Masaüstü ekranlarından uyarlanmış örnek görünümler. Veriler gösterim amaçlıdır; hesaplama yapılmaz.
function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="dm-mock">
      <figcaption>
        <span>{title}</span>
        <em>örnek görünüm</em>
      </figcaption>
      {children}
    </figure>
  );
}

type TableCell = { n: string; s: 'empty' | 'occupied' | 'kitchen' | 'paid'; t: string };
const STATE_LABEL: Record<TableCell['s'], string> = { empty: 'Boş', occupied: 'Oturdu', kitchen: 'Mutfakta', paid: 'Ödendi' };
const TABLES: TableCell[] = [
  { n: '1', s: 'occupied', t: '19:12' },
  { n: '2', s: 'empty', t: '' },
  { n: '3', s: 'kitchen', t: '19:31' },
  { n: '4', s: 'paid', t: '18:55' },
  { n: '5', s: 'occupied', t: '19:20' },
  { n: '6', s: 'empty', t: '' },
  { n: '7', s: 'kitchen', t: '19:36' },
  { n: '8', s: 'occupied', t: '19:44' },
];

export function SalonMock() {
  return (
    <Frame title="Salon">
      <ul className="dm-tables" role="list">
        {TABLES.map((t) => (
          <li key={t.n} className={`dm-table is-${t.s}`}>
            <b>Masa {t.n}</b>
            <span className="dm-pill-state">{STATE_LABEL[t.s]}</span>
            <time>{t.t || '--:--'}</time>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function KitchenMock() {
  return (
    <Frame title="Mutfak ve paket">
      <div className="dm-kitchen">
        <div className="dm-ticket">
          <header><b>Masa 3</b><time>04:12</time></header>
          <ul role="list">
            <li><span>2 x</span> Izgara köfte</li>
            <li><span>1 x</span> Mercimek çorbası</li>
            <li><span>1 x</span> Ayran <i>soğuk</i></li>
          </ul>
          <button type="button" tabIndex={-1}>Hazır</button>
        </div>
        <div className="dm-board">
          <section>
            <h4>Hazırlanıyor</h4>
            <p>Paket 118<small>Kapıda ödeme</small></p>
            <p>Paket 119<small>Kart</small></p>
          </section>
          <section>
            <h4>Yolda</h4>
            <p>Paket 116<small>Kurye: Ali</small></p>
          </section>
          <section>
            <h4>Teslim</h4>
            <p>Paket 114<small>19:02</small></p>
          </section>
        </div>
      </div>
    </Frame>
  );
}

export function PaymentMock() {
  return (
    <Frame title="Masa 4 tahsilat">
      <dl className="dm-pay-sum">
        <div><dt>Toplam</dt><dd>1.250,50 TL</dd></div>
        <div><dt>Ödenen</dt><dd className="is-ok">750,00 TL</dd></div>
        <div><dt>Kalan</dt><dd>500,50 TL</dd></div>
      </dl>
      <div className="dm-bar" role="img" aria-label="Ödenen 750,00 TL, kalan 500,50 TL">
        <i data-grow style={{ width: '60%' }} />
      </div>
      <ul className="dm-pay-rows" role="list">
        <li><span>Nakit</span><b>250,00 TL</b></li>
        <li><span>Kredi kartı</span><b>400,00 TL</b></li>
        <li><span>Yemek kartı</span><b>100,00 TL</b></li>
      </ul>
      <div className="dm-pay-methods" aria-hidden="true">
        <span>Nakit</span><span className="is-on">Kart</span><span>Yemek kartı</span>
      </div>
    </Frame>
  );
}

export function StockMock() {
  return (
    <Frame title="Stok ve reçete">
      <table className="dm-table-plain">
        <caption>Dana kıyma, parti sırası</caption>
        <thead><tr><th scope="col">Parti</th><th scope="col">Giriş</th><th scope="col">Kalan</th><th scope="col">Birim</th></tr></thead>
        <tbody>
          <tr><td>bat_01</td><td>02.11</td><td>3,2 kg</td><td>420,00 TL</td></tr>
          <tr><td>bat_02</td><td>09.11</td><td>8,0 kg</td><td>445,00 TL</td></tr>
          <tr><td>bat_03</td><td>15.11</td><td>12,5 kg</td><td>460,00 TL</td></tr>
        </tbody>
      </table>
      <div className="dm-recipe">
        <b>Izgara köfte, 1 porsiyon</b>
        <ul role="list">
          <li><span>Dana kıyma</span><i>180 g</i></li>
          <li><span>Soğan</span><i>25 g</i></li>
          <li><span>Zeytinyağı</span><i>8 ml</i></li>
        </ul>
        <small>Satışta en eski partiden düşer.</small>
      </div>
    </Frame>
  );
}

const HOURS: Array<[string, number]> = [
  ['12', 38], ['13', 72], ['14', 55], ['15', 30], ['16', 24], ['17', 41], ['18', 66], ['19', 94], ['20', 100], ['21', 78], ['22', 46],
];

export function ReportMock() {
  return (
    <Frame title="Saatlik satış">
      <div className="dm-chart" role="img" aria-label="Saatlik satış, en yoğun saat 20:00">
        {HOURS.map(([h, v]) => (
          <div key={h} className={v === 100 ? 'is-peak' : ''}>
            <i style={{ height: `${v}%` }} />
            <span>{h}</span>
          </div>
        ))}
      </div>
      <dl className="dm-kpis">
        <div><dt>Ciro</dt><dd>48.920,00 TL</dd></div>
        <div><dt>Adisyon</dt><dd>212</dd></div>
        <div><dt>Ortalama</dt><dd>230,75 TL</dd></div>
      </dl>
    </Frame>
  );
}

export function OfflineMock() {
  return (
    <Frame title="Bağlantı ve kayıt">
      <div className="dm-offline">
        <span className="dm-badge is-warn">İnternet yok</span>
        <span className="dm-badge is-ok">Satış açık</span>
      </div>
      <ul className="dm-sync" role="list">
        <li><span>Bekleyen kayıt</span><b>14</b></li>
        <li><span>Son eşitleme</span><b>18:42</b></li>
        <li><span>Yerel veritabanı</span><b>Sağlam</b></li>
      </ul>
      <ol className="dm-chain" aria-label="Denetim zinciri">
        <li><code>a91f 03c2</code><span>Ödeme alındı</span></li>
        <li><code>5be7 d410</code><span>Masa 4 kapandı</span></li>
        <li><code>c20a 77e9</code><span>Kasa kapatıldı</span></li>
      </ol>
    </Frame>
  );
}
