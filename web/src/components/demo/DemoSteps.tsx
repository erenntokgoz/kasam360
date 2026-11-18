import type { ReactNode } from 'react';
import { KitchenMock, OfflineMock, PaymentMock, ReportMock, SalonMock, StockMock } from './DemoMocks';

type Step = { id: string; phase: number; label: string; title: string; bullets: string[]; mock: ReactNode };

const STEPS: Step[] = [
  {
    id: 'salon', phase: 1, label: '01 Salon ve sipariş', title: 'Masalar bir bakışta',
    bullets: ['Her masanın durumu renkle ve yazıyla görünür.', 'Sipariş tek dokunuşla mutfağa gider.', 'Masa taşıma ve birleştirme açık siparişi bozmaz.'],
    mock: <SalonMock />,
  },
  {
    id: 'mutfak', phase: 2, label: '02 Mutfak ve paket', title: 'Fiş mutfağa kendiliğinden düşer',
    bullets: ['Mutfak ekranında bekleme süresi sayılır.', 'Hazır olan sipariş garsona bildirilir.', 'Paket siparişler hazırlanıyor, yolda, teslim sütunlarında izlenir.'],
    mock: <KitchenMock />,
  },
  {
    id: 'tahsilat', phase: 3, label: '03 Tahsilat', title: 'Hesabı istediğiniz gibi bölün',
    bullets: ['Nakit, kart ve yemek kartı aynı hesapta kullanılır.', 'Ödenen ve kalan tutar her adımda görünür.', 'Kasa kapanışında nakit ve kart ayrı toplanır.'],
    mock: <PaymentMock />,
  },
  {
    id: 'stok', phase: 4, label: '04 Stok ve reçete', title: 'Maliyet gerçek partiden gelir',
    bullets: ['Mal girişi parti olarak kaydedilir.', 'Satışta stok en eski partiden düşer.', 'Reçete, her porsiyonun gerçek maliyetini verir.'],
    mock: <StockMock />,
  },
  {
    id: 'rapor', phase: 5, label: '05 Raporlar', title: 'Hangi saat kazandırıyor',
    bullets: ['Saatlik ve günlük satış tek ekranda.', 'İptal ve fire kayıtları ayrı izlenir.', 'Raporlar dışa aktarılabilir.'],
    mock: <ReportMock />,
  },
  {
    id: 'guvenli', phase: 6, label: '06 İnternetsiz ve güvenli', title: 'Bağlantı kopsa da satış sürer',
    bullets: ['Tüm kayıtlar önce cihazdaki veritabanına yazılır.', 'Bağlantı dönünce bekleyen kayıtlar eşitlenir.', 'Denetim kaydı zincirle mühürlüdür, sonradan değiştirilemez.'],
    mock: <OfflineMock />,
  },
];

export function DemoSteps() {
  return (
    <>
      {STEPS.map((s, i) => (
        <section key={s.id} id={s.id} data-phase={s.phase} className={`dm-step ${i % 2 === 0 ? 'is-left' : 'is-right'}`} aria-labelledby={`${s.id}-h`}>
          <div className="dm-card" data-fx="card">
            <p className="dm-step-label">{s.label}</p>
            <h2 id={`${s.id}-h`}>{s.title}</h2>
            <ul className="dm-bullets" role="list">
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            {s.mock}
          </div>
        </section>
      ))}
    </>
  );
}
