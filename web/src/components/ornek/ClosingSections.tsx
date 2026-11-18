// Maket yolculuğundan sonraki düz bölümler: hangi cihazda ne çalışır ve kapanış çağrısı.
// Burada 3B yok; ziyaretçi karar vereceği bilgiyi sakin bir yüzeyde okur.
import Link from 'next/link';

interface Device {
  platform: string;
  place: string;
  jobs: string[];
}

const DEVICES: Device[] = [
  {
    platform: 'Windows',
    place: 'Kasada ve mutfakta',
    jobs: ['Kasa, adisyon ve bölünmüş ödeme', 'Mutfak ekranı', 'Stok, reçete ve raporlar'],
  },
  {
    platform: 'Android',
    place: 'Salonda ve yolda',
    jobs: ['Garsonun masadan sipariş girmesi', 'Masa durumunu görme', 'Kurye teslim onayı'],
  },
];

export function DevicesSection() {
  return (
    <section className="o-devices" aria-labelledby="o-devices-title">
      <div className="o-devices-head">
        <h2 id="o-devices-title">Kasa Windows’ta, garson Android’de</h2>
        <p>
          Cihazlar dükkânın kendi ağı üzerinden konuşur. İnternet kesildiğinde garsonun girdiği sipariş yine mutfağa ve
          kasaya ulaşır.
        </p>
      </div>
      <div className="o-device-grid">
        {DEVICES.map((device) => (
          <article key={device.platform} className="o-device">
            <h3>{device.platform}</h3>
            <p className="o-device-place">{device.place}</p>
            <ul>
              {device.jobs.map((job) => (
                <li key={job}>{job}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

// Kurulum gerçekten sıralı bir iştir; numara burada süs değil, yapılacak sırayı gösterir.
const SETUP_STEPS: Array<{ title: string; body: string }> = [
  { title: 'Hesabınızı açın', body: 'E-posta ve işletme adıyla, bu sitede.' },
  { title: 'Kasaya kurun', body: 'Windows bilgisayara indirip hesabınızla bağlayın.' },
  { title: 'Menüyü ve masaları girin', body: 'Ürün, fiyat ve salon düzeni; garson telefonları aynı ağdan katılır.' },
];

export function ClosingSection() {
  return (
    <section className="o-closing" aria-labelledby="o-closing-title">
      <div className="o-closing-copy">
        <h2 id="o-closing-title">Kendi masalarınızı kurun, bir akşam servisinde deneyin.</h2>
        <div className="o-actions">
          <Link href="/kayit" className="o-button">Ücretsiz dene</Link>
          <Link href="/sorular" className="o-button o-button-quiet">Sık sorulanlar</Link>
        </div>
      </div>
      <ol className="o-setup">
        {SETUP_STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="o-setup-index o-num" aria-hidden="true">{index + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function OrnekFooter() {
  return (
    <footer className="o-footer">
      <span>© 2026 KASAM360</span>
      <nav aria-label="Yasal">
        <Link href="/gizlilik">Gizlilik</Link>
        <Link href="/kvkk">KVKK</Link>
        <Link href="/iletisim">İletişim</Link>
      </nav>
    </footer>
  );
}
