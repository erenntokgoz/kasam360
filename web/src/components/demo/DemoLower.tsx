import Link from 'next/link';

const REPO = 'https://github.com/erenntokgoz/kasam360/releases/latest/download';

const PLANS = [
  { name: 'Başlangıç', price: '790', note: '1 kasa cihazı', items: ['Salon, sipariş ve tahsilat', 'Temel raporlar', 'İnternetsiz çalışma'], featured: false },
  { name: 'İşletme', price: '1.490', note: '3 cihaz', items: ['Mutfak ekranı', 'Stok, reçete ve FIFO maliyet', 'Cari hesap ve tedarikçi', 'Fire ve iptal radarı'], featured: true },
  { name: 'Geniş', price: '2.490', note: '10 cihaz', items: ['İşletme paketindeki her şey', 'Dışa aktarılabilir raporlar', 'Öncelikli destek'], featured: false },
];

const COMPARE: Array<[string, string, string]> = [
  ['İnternet kesilince satış', 'Devam eder', 'Durur ya da kısıtlanır'],
  ['Ek donanım paketi', 'Zorunlu değil', 'Çoğunlukla zorunlu'],
  ['Kayıtların ilk yazıldığı yer', 'Kendi cihazınız', 'Uzak sunucu'],
  ['Stok maliyeti', 'Gerçek parti, FIFO', 'Ortalama tahmin'],
];

const FAQ: Array<[string, string]> = [
  ['İnternet kesilirse ne olur?', 'Satış, mutfak ve tahsilat çalışmaya devam eder. Kayıtlar cihazdaki veritabanına yazılır; bağlantı gelince eşitlenir.'],
  ['Özel bir cihaz gerekiyor mu?', 'Hayır. Windows bilgisayar ve Android telefon ya da tablet yeterlidir. Fiş yazıcısı kullanıyorsanız bağlayabilirsiniz.'],
  ['Birden fazla cihaz kullanabilir miyim?', 'Evet. Paketinizdeki cihaz sayısı kadar kasa, garson ve mutfak cihazı eklenir.'],
  ['Verilerim nerede tutuluyor?', 'Önce işletmenizdeki cihazda. Bulut eşitleme paketinize bağlıdır ve şifreli bağlantıyla yapılır.'],
  ['Personel yetkileri ayarlanabiliyor mu?', 'Sahip, yönetici, kasiyer, garson ve mutfak rolleri vardır. Her rol yalnız kendi ekranını görür.'],
  ['Denemek ücretli mi?', 'Hayır. Hesap açıp uygulamayı kurarak deneyebilirsiniz.'],
];

const FOOT: Array<[string, Array<[string, string]>]> = [
  ['Ürün', [['Özellikler', '/ozellikler'], ['Abonelik', '/abonelik'], ['İndir', '/indir']]],
  ['Destek', [['Sorular', '/sorular'], ['Destek', '/destek'], ['İletişim', '/iletisim']]],
  ['Hesap', [['Giriş', '/giris'], ['Kayıt', '/kayit'], ['Hesabım', '/hesabim']]],
  ['Yasal', [['Gizlilik', '/gizlilik'], ['KVKK', '/kvkk'], ['Kullanım şartları', '/kullanim-sartlari'], ['İade', '/iade']]],
];

export function DemoLower() {
  return (
    <>
      <section id="fiyat" data-phase="6" className="dm-block" aria-labelledby="fiyat-h">
        <div className="dm-panel">
          <h2 id="fiyat-h">Paketler</h2>
          <p className="dm-lead">Fiyatlar örnektir; yayın öncesi güncellenecek.</p>
          <div className="dm-plans">
            {PLANS.map((p) => (
              <article key={p.name} className={p.featured ? 'dm-plan is-featured' : 'dm-plan'}>
                <h3>{p.name}</h3>
                <p className="dm-price"><b>{p.price} TL</b><span>/ ay</span><em>örnek</em></p>
                <p className="dm-plan-note">{p.note}</p>
                <ul role="list">
                  {p.items.map((it) => (<li key={it}>{it}</li>))}
                </ul>
                <Link href="/kayit" className={p.featured ? 'dm-btn dm-btn-primary' : 'dm-btn dm-btn-ghost'}>Ücretsiz dene</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-phase="6" className="dm-block" aria-labelledby="fark-h">
        <div className="dm-panel">
          <h2 id="fark-h">Tipik bulut kasaya karşı</h2>
          <div className="dm-compare" role="table" aria-label="Karşılaştırma">
            <div role="row" className="dm-compare-head">
              <span role="columnheader">Konu</span><span role="columnheader">KASAM360</span><span role="columnheader">Tipik bulut kasa</span>
            </div>
            {COMPARE.map(([k, a, b]) => (
              <div role="row" key={k}>
                <span role="rowheader">{k}</span><b role="cell">{a}</b><span role="cell">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sss" data-phase="6" className="dm-block" aria-labelledby="sss-h">
        <div className="dm-panel dm-narrow">
          <h2 id="sss-h">Sık sorulanlar</h2>
          <div className="dm-faq">
            {FAQ.map(([q, a]) => (
              <details key={q} name="sss">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="indir" data-phase="6" className="dm-block" aria-labelledby="indir-h">
        <div className="dm-panel dm-download">
          <div>
            <h2 id="indir-h">Kurun ve deneyin</h2>
            <p className="dm-lead">Kasa için Windows, garson ve mutfak için Android.</p>
          </div>
          <div className="dm-dl-buttons">
            <a className="dm-btn dm-btn-primary" href={`${REPO}/kasam360-kurulum.exe`}>Windows için indir</a>
            <a className="dm-btn dm-btn-ghost" href={`${REPO}/kasam360-android.apk`}>Android için indir</a>
          </div>
        </div>
      </section>

      <footer className="dm-footer">
        <div className="dm-footer-in">
          <div className="dm-footer-brand">
            <b>KASAM360</b>
            <p>Restoran ve kafeler için internetsiz çalışan kasa programı.</p>
          </div>
          {FOOT.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3>{title}</h3>
              <ul role="list">
                {links.map(([label, href]) => (<li key={href}><Link href={href}>{label}</Link></li>))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="dm-copy">KASAM360</p>
      </footer>
    </>
  );
}
