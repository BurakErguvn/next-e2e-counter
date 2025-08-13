# Sui Counter DApp (Move + Next.js)

[Türkçe] | [English](./README.md)

## Genel Bakış

Bu depo, Sui üzerinde çalışan bir Move `Counter` (sayaç) modülü ile Next.js 14 (App Router) tabanlı bir web arayüzünü birleştiren minimal tam yığın (full‑stack) bir örnektir. Move paketi paylaşılan (`shared`) bir `Counter` nesnesi ve yönetim fonksiyonları sağlar; frontend ise Sui cüzdanına bağlanma, sayaç oluşturma, yerelde saklanan sayaç ID'lerini listeleme/seçme ve artırma / azaltma / sıfırlama / değer atama işlemlerini yürütmeyi sağlar.

## Klasör Yapısı

```
move/counter/        # Move paketi (on‑chain mantık)
src/                 # Next.js arayüzü
  app/               # App Router sayfaları
  components/        # React bileşenleri
  hooks/             # Sui etkileşimleri için custom hook'lar
  constants/         # Konfigürasyon (package id vb.)
  types/             # TypeScript tipleri
```

## Teknoloji Yığını

- Move (Sui) akıllı kontrat
- Next.js 14 (App Router)
- React 18 + TypeScript
- @mysten/dapp-kit & @mysten/sui
- React Query (@tanstack/react-query)
- Tailwind CSS
- react-hot-toast

## Akıllı Kontrat (Move)

Detaylı [dokümantasyon](./move/counter/README.tr.md) için `./move/counter/README.tr.md` (ve İngilizce için `README.md`) dosyalarına bakın. Başlıca özellikler:

- Paylaşılan `Counter { id, owner, count }`
- Giriş fonksiyonları: `create`, `increment`, `decrement`, `reset` (sahip), `set_value` (sahip)
- Azaltmada underflow koruması
- `CounterCreated` event yayımı
- Temiz hata kodları (`ENotNegative`, `ENotOwner`)

## Frontend Özellikleri

- `@mysten/dapp-kit` ile cüzdan bağlama
- Yeni sayaç oluşturma (oluşturulan shared object otomatik eklenmeye çalışılır)
- Mevcut sayaç object ID'lerini elle ekleme (shared object'ler otomatik keşfedilmez)
- `localStorage` ile sayaç ID'leri ve seçilen sayaç kalıcı saklama
- Artır / azalt / sıfırla / istenilen değeri ata
- Basit loading durumu + toast bildirimleri

## Konfigürasyon

Kontrat paket adresi `src/constants/config.ts` içindeki `COUNTER_PACKAGE_ID` sabitinden alınır. Kendi paketiniz yayınlandıktan sonra bu değeri güncelleyin.

## Hızlı Başlangıç

### 1. Bağımlılıkları Kur

```bash
npm install
```

### 2. Geliştirme Sunucusunu Başlat

```bash
npm run dev
```

Tarayıcıda http://localhost:3000 açın.

### 3. Move Paketi Derle & Test Et

```bash
cd move/counter
sui move build
sui move test   # (önce tests/ içindeki testleri aç / yaz)
```

### 4. Move Paketini Yayınla

```bash
sui client publish --gas-budget 100000000
```

Yayın sonrası frontend'de `COUNTER_PACKAGE_ID` değerini güncelleyin.

### 5. Uygulamayı Kullan

1. Sui cüzdanını bağla.
2. "Yeni Sayaç" düğmesine basarak paylaşılan sayaç oluştur (event yakalanırsa otomatik eklenir).
3. Mevcut sayaç object ID'sini elle ekleyebilirsin.
4. Sağlanan kontrollerle etkileşim kur.

## Ortam / Araç Notları

- Move paketini derleyip yayınlamak için Sui CLI (devnet veya localnet) kurulu ve yapılandırılmış olmalı.
- Bu örnek sayaç object ID'lerini yerelde tutar; üretim ortamında event indexer veya backend servis ile keşif yapılabilir.

## Genişletme Fikirleri

- Event indexer ile sayaçların sayfalanması ve listelenmesi
- Toplu işlemler (örn. increment_by)
- Move modülü için kapsamlı test paketi
- Arayüzde İngilizce/Türkçe otomatik i18n desteği
- Read‑only zincir sorguları için server components kullanımı

## Lisans

MIT © 2025 Burak Ergüven

Bkz. [LICENSE](./LICENSE).

## Yazar

Burak Ergüven

---

İngilizce dokümantasyon için [README.md](./README.md) dosyasına bakın.
