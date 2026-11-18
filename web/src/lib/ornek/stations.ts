// Kaydırma yolculuğunun durakları. Her durak hem metni hem maket kamerasının baktığı yeri taşır;
// metin ile görüntü aynı kayıttan geldiği için biri değişip diğeri unutulamaz.

export type StationId = 'hero' | 'salon' | 'mutfak' | 'kasa' | 'kurye' | 'depo' | 'bulut';

export type Vec3 = readonly [number, number, number];

export interface CameraShot {
  position: Vec3;
  target: Vec3;
}

export interface Station {
  id: Exclude<StationId, 'hero'>;
  title: string;
  body: string;
  facts: string[];
}

export const CAMERA_SHOTS: Record<StationId, CameraShot> = {
  hero: { position: [16, 20, 24], target: [1.5, 2, 0.5] },
  salon: { position: [8, 11, 17], target: [0.6, 0, 2.8] },
  mutfak: { position: [2.5, 8, 6.5], target: [-1, 1, -5.6] },
  kasa: { position: [15.5, 6.5, 12.5], target: [8.8, 1, 4.8] },
  kurye: { position: [4, 24, 33], target: [3, 0, 10.5] },
  depo: { position: [-2.5, 8, 4.5], target: [-9.2, 0.6, -5.6] },
  bulut: { position: [6, 30, 30], target: [2, 3, -1] },
};

export const STATIONS: Station[] = [
  {
    id: 'salon',
    title: 'Salon tek bakışta',
    body: 'Dolu masa yeşil, hesap isteyen sarı. Garson siparişi Android telefondan girer; kasada aynı anda görünür.',
    facts: ['Masa taşıma ve birleştirme', 'Garson telefonu dükkânın ağında çalışır'],
  },
  {
    id: 'mutfak',
    title: 'Sipariş mutfağa kâğıtsız düşer',
    body: 'Mutfak ekranı siparişleri geliş sırasıyla dizer, bekleme süresini dakika dakika gösterir. Hazır olan tabak tek dokunuşla salona bildirilir.',
    facts: ['Geciken sipariş öne çıkar', 'İstenirse yazıcıya da çıkar'],
  },
  {
    id: 'kasa',
    title: 'Hesabı nasıl isterlerse öyle bölün',
    body: 'Nakit, kart ve yemek kartı aynı hesapta. Kişi başına ya da ürün ürün bölün; kalan tutar her adımda ekranda.',
    facts: ['Gün sonunda nakit ve kart ayrı sayılır', 'İptal ve ikram kim yaptıysa onun adıyla kaydedilir'],
  },
  {
    id: 'kurye',
    title: 'Paket siparişin yolu görünür',
    body: 'Paket sipariş kuryeye atanır, yolda olduğu haritada izlenir. Teslim edilince hesap kendiliğinden kapanır.',
    facts: ['Telefonla gelen siparişe müşteri kaydı', 'Kurye başına gün sonu hesabı'],
  },
  {
    id: 'depo',
    title: 'Stok gerçek alış fiyatıyla düşer',
    body: 'Her mal girişi ayrı parti olarak kaydedilir. Satılan ürün, reçetesindeki malzemeyi en eski partiden düşer; maliyet tahmin değil, faturadaki fiyattır.',
    facts: ['Reçete ve porsiyon maliyeti', 'Fire ve sayım farkı ayrı raporda'],
  },
  {
    id: 'bulut',
    title: 'Akşam evden bakın',
    body: 'Bağlantı geldiğinde gün boyu tutulan kayıtlar buluta geçer. Ciro, iptal ve fire raporu telefonunuzdan açılır.',
    facts: ['Kayıtlar önce dükkândaki bilgisayarda', 'Bulut yalnızca kopya ve rapor için'],
  },
];
