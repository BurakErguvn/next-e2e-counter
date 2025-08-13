# Counter Move Modülü (Sui)

[Türkçe] | [English](./README.md)

## Genel Bakış

Sui üzerinde paylaşılan (`shared`) bir `Counter` (sayaç) nesnesi oluşturan, artırma / azaltma, sıfırlama (sadece sahip) ve istenen değeri set etme (sadece sahip) işlemlerini sağlayan minimal Move paketi. Yeni bir sayaç oluşturulduğunda `CounterCreated` olayı (event) yayılır.

## Özellikler

- Paylaşılan `Counter` nesnesi (`has key`)
- Sahip kontrollü yönetim fonksiyonları: `reset`, `set_value`
- Negatif olmaya karşı güvenli azaltma
- Off‑chain indeksleme için olay (event) yayımı
- Açık ve anlaşılır hata kodları

## Modül Yolu

`counter::counter` (yayın adresi: `0xe3cd9ebdb6e22486e15322868175642a21bcbff99bb2016accc0fd74703f5f67` – yeniden yayınlarsanız güncelleyin)

## Tipler

- `struct Counter { id: UID, owner: address, count: u64 }`
- `struct CounterCreated { counter_id: ID, owner: address }`

## Fonksiyonlar

| Fonksiyon                                             | Açıklama                                                   | Erişim       | Abort          |
| ----------------------------------------------------- | ---------------------------------------------------------- | ------------ | -------------- |
| `create(&mut TxContext)`                              | Yeni paylaşılan sayaç oluşturur (count = 0) ve event yayar | Herkes       | —              |
| `increment(&mut Counter)`                             | Sayacı 1 artırır                                           | Herkes       | —              |
| `decrement(&mut Counter)`                             | Sayacı 1 azaltır (`count > 0` şartı)                       | Herkes       | `ENotNegative` |
| `reset(&mut Counter, &mut TxContext)`                 | Sayacı 0'a çeker                                           | Sadece sahip | `ENotOwner`    |
| `set_value(&mut Counter, value: u64, &mut TxContext)` | Sayaç değerini verilen değere set eder                     | Sadece sahip | `ENotOwner`    |

## Hata Kodları

| Sabit          | Anlamı                                          |
| -------------- | ----------------------------------------------- |
| `ENotNegative` | `count == 0` iken azaltma denemesi              |
| `ENotOwner`    | Sahip olmayanın sahip fonksiyonlarını çağırması |

## Event

| Event            | Alanlar                            | Tetik           |
| ---------------- | ---------------------------------- | --------------- |
| `CounterCreated` | `counter_id: ID`, `owner: address` | `create` içinde |

## Hızlı Başlangıç

### 1. Gereksinimler

- Sui CLI kurulu (devnet / localnet yapılandırılmış)
- Move araçları (Sui ile birlikte gelir)

### 2. Derleme

```
sui move build
```

### 3. Test

`tests/counter_tests.move` içindeki örnek test şablonunu açıp düzenleyin:

```
sui move test
```

### 4. Yayınlama

```
sui client publish --gas-budget 100000000
```

Yayınlanan paket adresini kaydedin ve farklıysa `Move.toml` içindeki `[addresses]` bölümünde güncelleyin.

### 5. Etkileşim (CLI Örnekleri)

Oluşturulan sayaç nesnesi kimliğini `$CID` değişkenine kaydettiğinizi varsayalım.

Oluştur:

```
sui client call \
  --package <PAKET_ADRESI> \
  --module counter \
  --function create \
  --gas-budget 10000000
```

Arttır:

```
sui client call \
  --package <PAKET_ADRESI> \
  --module counter \
  --function increment \
  --args $CID \
  --gas-budget 5000000
```

Azalt:

```
sui client call \
  --package <PAKET_ADRESI> \
  --module counter \
  --function decrement \
  --args $CID \
  --gas-budget 5000000
```

Sıfırla (sahip):

```
sui client call \
  --package <PAKET_ADRESI> \
  --module counter \
  --function reset \
  --args $CID \
  --gas-budget 5000000
```

Değeri set et (sahip):

```
sui client call \
  --package <PAKET_ADRESI> \
  --module counter \
  --function set_value \
  --args $CID 42 \
  --gas-budget 5000000
```

### 6. Sayaç Sorgulama

```
sui client object $CID
```

`count` alanına bakın.

## Geliştirme Notları

- Modül paylaşılan nesne kullanır; bu nedenle tasarım gereği herkes artırıp azaltabilir. Kısıtlama için yetenek (capability) veya non‑shared tasarım gerekir.
- Sahip kontrolleri `reset` ve `set_value` için çağrı anındaki `sender` adresini kullanır.

## Genişletme Fikirleri

- `increment_by(u64)` (overflow kontrolü ile)
- Son güncellenme zaman damgası (Clock modülü ile)
- Her durum değişimine event yayımı

## Lisans

Bu proje MIT Lisansı ile lisanslanmıştır - bkz. [LICENSE](./LICENSE).
