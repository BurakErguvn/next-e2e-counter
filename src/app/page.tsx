"use client";

import { useState, useEffect } from "react";
import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { CounterObject } from "@/types/counter";
import { COUNTER_PACKAGE_ID } from "@/constants/config";
import toast from "react-hot-toast";
import { ConnectButton } from "@mysten/dapp-kit";

export default function Home() {
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();
  const suiClient = useSuiClient();
  const [counters, setCounters] = useState<CounterObject[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCounter, setSelectedCounter] = useState<CounterObject | null>(
    null
  );
  const [newValue, setNewValue] = useState<string>("");
  const [customValue, setCustomValue] = useState<string>(""); // localStorage'dan sayaçları yükle
  useEffect(() => {
    const savedCounters = localStorage.getItem("sui-counters");
    const savedSelectedCounter = localStorage.getItem("sui-selected-counter");

    if (savedCounters) {
      try {
        const parsedCounters = JSON.parse(savedCounters) as CounterObject[];
        setCounters(parsedCounters);

        if (savedSelectedCounter) {
          const parsedSelected = JSON.parse(
            savedSelectedCounter
          ) as CounterObject;
          setSelectedCounter(parsedSelected);
        } else if (parsedCounters.length > 0) {
          setSelectedCounter(parsedCounters[0]);
        }
      } catch (error) {
        console.error("Error loading saved counters:", error);
        localStorage.removeItem("sui-counters");
        localStorage.removeItem("sui-selected-counter");
      }
    }
  }, []);

  // Sayaçları localStorage'a kaydet
  const saveCountersToStorage = (
    countersToSave: CounterObject[],
    selectedToSave: CounterObject | null
  ) => {
    localStorage.setItem("sui-counters", JSON.stringify(countersToSave));
    if (selectedToSave) {
      localStorage.setItem(
        "sui-selected-counter",
        JSON.stringify(selectedToSave)
      );
    } else {
      localStorage.removeItem("sui-selected-counter");
    }
  };

  useEffect(() => {
    // Sayaçlar yüklendikten sonra ve cüzdan bağlandıktan sonra refresh yap
    if (counters.length > 0 && currentAccount) {
      refreshCounters();
    }
  }, [currentAccount]);

  // Sayaç verilerini yenile
  const refreshCounters = async () => {
    if (counters.length === 0) return;

    setLoading(true);
    try {
      const updatedCounters = await Promise.all(
        counters.map(async (counter) => {
          try {
            const obj = await suiClient.getObject({
              id: counter.objectId,
              options: { showContent: true },
            });
            return obj.data as CounterObject;
          } catch (error) {
            console.error(
              `Error refreshing counter ${counter.objectId}:`,
              error
            );
            return counter; // Hata durumunda eski veriyi koru
          }
        })
      );

      setCounters(updatedCounters);

      // Seçili sayacı da güncelle
      if (selectedCounter) {
        const updatedSelected = updatedCounters.find(
          (c) => c.objectId === selectedCounter.objectId
        );
        if (updatedSelected) {
          setSelectedCounter(updatedSelected);
          saveCountersToStorage(updatedCounters, updatedSelected);
        }
      }
    } catch (error) {
      console.error("Error refreshing counters:", error);
      toast.error("Sayaçlar güncellenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const executeTransaction = async (
    tx: Transaction,
    successMessage: string,
    isCreateTransaction = false
  ) => {
    if (!currentAccount) {
      toast.error("Lütfen cüzdanınızı bağlayın");
      return;
    }

    try {
      setLoading(true);
      signAndExecuteTransaction(
        { transaction: tx },
        {
          onSuccess: async (result) => {
            console.log("=== TRANSACTION RESULT START ===");
            console.log("Full transaction result:", result);
            console.log("Transaction digest:", result.digest);
            console.log("=== TRANSACTION RESULT END ===");
            
            toast.success(successMessage);

            // Eğer bu bir create transaction ise
            if (isCreateTransaction) {
              try {
                // Transaction digest'den events'leri al
                const digest = result.digest;
                if (digest) {
                  console.log("Getting transaction block for digest:", digest);
                  
                  // Transaction effects'ini al
                  const txResult = await suiClient.getTransactionBlock({
                    digest: digest,
                    options: {
                      showEffects: true,
                      showEvents: true,
                      showObjectChanges: true,
                    },
                  });
                  
                  console.log("=== TRANSACTION BLOCK RESULT START ===");
                  console.log("Full txResult:", txResult);
                  console.log("Events:", txResult.events);
                  console.log("Object changes:", txResult.objectChanges);
                  console.log("Effects:", txResult.effects);
                  console.log("=== TRANSACTION BLOCK RESULT END ===");

                  // CounterCreated eventlerini bul
                  const counterCreatedEvents = txResult.events?.filter(
                    (event: any) => {
                      console.log("Checking event:", event);
                      console.log("Event type:", event.type);
                      return event.type?.includes("CounterCreated");
                    }
                  );
                  
                  console.log("Found CounterCreated events:", counterCreatedEvents);

                  if (counterCreatedEvents && counterCreatedEvents.length > 0) {
                    // Event'den counter ID'sini al
                    const eventData = counterCreatedEvents[0].parsedJson as any;
                    const counterId = eventData?.counter_id;
                    
                    console.log("Event data:", eventData);
                    console.log("Counter ID from event:", counterId);

                    if (counterId) {
                      // Counter objesinin detaylarını getir
                      const counterObj = await suiClient.getObject({
                        id: counterId,
                        options: { showContent: true },
                      });
                      
                      console.log("Counter object:", counterObj);

                      if (counterObj.data) {
                        const newCounter = counterObj.data as CounterObject;
                        const updatedCounters = [...counters, newCounter];

                        setCounters(updatedCounters);
                        setSelectedCounter(newCounter);
                        saveCountersToStorage(updatedCounters, newCounter);

                        toast.success("Yeni sayaç otomatik olarak eklendi!");
                        return; // Başarılı olduysa refresh'e gerek yok
                      }
                    }
                  }

                  // Event ile ekleme başarısız olduysa object changes'e bak
                  console.log("Trying object changes approach...");
                  const createdObjects = txResult.objectChanges?.filter(
                    (change: any) => {
                      console.log("Checking object change:", change);
                      return change.type === "created" &&
                        change.objectType?.includes("counter::Counter");
                    }
                  ) as any[];
                  
                  console.log("Found created counter objects:", createdObjects);

                  if (createdObjects && createdObjects.length > 0) {
                    const newCounterId = createdObjects[0].objectId;
                    console.log("Counter ID from object changes:", newCounterId);

                    // Counter objesinin detaylarını getir
                    const counterObj = await suiClient.getObject({
                      id: newCounterId,
                      options: { showContent: true },
                    });
                    
                    console.log("Counter object from object changes:", counterObj);

                    if (counterObj.data) {
                      const newCounter = counterObj.data as CounterObject;
                      const updatedCounters = [...counters, newCounter];

                      setCounters(updatedCounters);
                      setSelectedCounter(newCounter);
                      saveCountersToStorage(updatedCounters, newCounter);

                      toast.success("Yeni sayaç otomatik olarak eklendi!");
                      return; // Başarılı olduysa refresh'e gerek yok
                    }
                  }
                }
              } catch (error) {
                console.error("Error auto-adding new counter:", error);
              }

              // Otomatik ekleme başarısız olduysa manual refresh
              setTimeout(() => {
                refreshCounters();
                toast.success(
                  "Sayaç oluşturuldu! Manuel olarak eklemek için object ID'sini kullanın."
                );
              }, 3000);
            } else {
              // Normal işlemler için counter'ları refresh et
              setTimeout(() => refreshCounters(), 2000);
            }
          },
          onError: (error: any) => {
            console.error("Transaction error:", error);
            toast.error(error.message || "İşlem başarısız");
          },
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = () => {
    if (!selectedCounter) return;
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::increment`,
      arguments: [tx.object(selectedCounter.objectId)],
    });
    executeTransaction(tx, "Sayaç artırıldı!");
  };

  const handleDecrement = () => {
    if (!selectedCounter) return;
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::decrement`,
      arguments: [tx.object(selectedCounter.objectId)],
    });
    executeTransaction(tx, "Sayaç azaltıldı!");
  };

  const handleReset = () => {
    if (!selectedCounter) return;
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::reset`,
      arguments: [tx.object(selectedCounter.objectId)],
    });
    executeTransaction(tx, "Sayaç sıfırlandı!");
  };

  const handleSetValue = () => {
    if (!selectedCounter || !customValue) return;
    const value = parseInt(customValue);
    if (isNaN(value)) {
      toast.error("Geçerli bir sayı girin");
      return;
    }
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::set_value`,
      arguments: [tx.object(selectedCounter.objectId), tx.pure.u64(value)],
    });
    executeTransaction(tx, `Sayaç ${value} olarak ayarlandı!`);
    setCustomValue("");
  };

  const handleCreateCounter = () => {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::create`,
      arguments: [],
    });
    executeTransaction(tx, "Yeni sayaç oluşturuldu!", true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Sui Counter DApp
          </h1>
          <p className="text-gray-600 mb-6">
            Sui blockchain üzerinde çalışan akıllı sayaç uygulaması
          </p>

          {/* Contract Address */}
          <div className="bg-white rounded-lg p-4 border border-gray-200 mb-6">
            <p className="text-sm text-gray-500 mb-2">Akıllı Kontrat Adresi:</p>
            <code className="text-xs bg-gray-100 px-3 py-1 rounded font-mono text-gray-800">
              {COUNTER_PACKAGE_ID}
            </code>
          </div>
        </div>

        {/* Wallet Connection */}
        <div className="card mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Cüzdan Durumu
              </h2>
              {currentAccount ? (
                <div>
                  <p className="text-green-600 font-medium">✓ Bağlı</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {currentAccount.address.slice(0, 10)}...
                    {currentAccount.address.slice(-8)}
                  </p>
                </div>
              ) : (
                <p className="text-red-600 font-medium">✗ Bağlı değil</p>
              )}
            </div>
            <ConnectButton />
          </div>
        </div>

        {/* Manual Counter Input - Shared Objects için */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Sayaç Objesi Ekle
          </h2>
          <p className="text-gray-600 mb-4">
            Shared object olan Counter'lar otomatik görünmeyebilir. Object
            ID'sini manuel olarak ekleyebilirsiniz:
          </p>
          <div className="flex gap-4">
            <input
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="Counter Object ID'sini girin (0x...)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              className="btn-primary"
              onClick={async () => {
                if (!newValue.startsWith("0x")) {
                  toast.error("Geçerli bir object ID girin (0x ile başlamalı)");
                  return;
                }
                try {
                  const obj = await suiClient.getObject({
                    id: newValue,
                    options: { showContent: true },
                  });
                  if (obj.data) {
                    const counterObj = obj.data as CounterObject;
                    // Mevcut listede yoksa ekle
                    const existingCounters = counters.filter(
                      (c) => c.objectId !== counterObj.objectId
                    );
                    const newCounters = [...existingCounters, counterObj];

                    setCounters(newCounters);
                    setSelectedCounter(counterObj);
                    saveCountersToStorage(newCounters, counterObj);
                    setNewValue("");
                    toast.success("Sayaç eklendi ve kaydedildi!");
                  } else {
                    toast.error("Object bulunamadı!");
                  }
                } catch (error) {
                  toast.error("Object getirilemedi!");
                }
              }}
            >
              Sayaç Ekle
            </button>
          </div>
        </div>

        {/* Counter Selection */}
        {counters.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Sayaç Seçin
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {counters.map((counter) => (
                <div
                  key={counter.objectId}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedCounter?.objectId === counter.objectId
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => {
                    setSelectedCounter(counter);
                    saveCountersToStorage(counters, counter);
                  }}
                >
                  <p className="text-sm text-gray-500 mb-1">ID:</p>
                  <p className="text-xs font-mono text-gray-700 mb-2">
                    {counter.objectId.slice(0, 10)}...
                  </p>
                  <p className="text-lg font-semibold text-gray-800 mb-2">
                    Sayaç: {counter.content?.fields.count || "0"}
                  </p>
                  <button
                    className="text-red-500 hover:text-red-700 text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      const newCounters = counters.filter(
                        (c) => c.objectId !== counter.objectId
                      );
                      setCounters(newCounters);

                      if (selectedCounter?.objectId === counter.objectId) {
                        const newSelected =
                          newCounters.length > 0 ? newCounters[0] : null;
                        setSelectedCounter(newSelected);
                        saveCountersToStorage(newCounters, newSelected);
                      } else {
                        saveCountersToStorage(newCounters, selectedCounter);
                      }

                      toast.success("Sayaç listeden kaldırıldı");
                    }}
                  >
                    ✕ Kaldır
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Counter Controls */}
        {selectedCounter && (
          <div className="card mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Sayaç Kontrolleri
            </h2>

            {/* Current Value */}
            <div className="text-center mb-6">
              <div className="text-6xl font-bold text-primary-600 mb-2">
                {selectedCounter.content?.fields.count || "0"}
              </div>
              <p className="text-gray-600">Mevcut Değer</p>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <button
                className="btn-primary"
                onClick={handleIncrement}
                disabled={loading || !currentAccount}
              >
                +1 Artır
              </button>
              <button
                className="btn-primary"
                onClick={handleDecrement}
                disabled={loading || !currentAccount}
              >
                -1 Azalt
              </button>
              <button
                className="btn-secondary"
                onClick={handleReset}
                disabled={loading || !currentAccount}
              >
                Sıfırla
              </button>
              <button
                className="btn-secondary"
                onClick={handleCreateCounter}
                disabled={loading || !currentAccount}
              >
                Yeni Sayaç
              </button>
            </div>

            {/* Set Custom Value */}
            <div className="flex gap-4">
              <input
                type="number"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                placeholder="Yeni değer girin"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={loading || !currentAccount}
              />
              <button
                className="btn-primary"
                onClick={handleSetValue}
                disabled={loading || !currentAccount || !customValue}
              >
                Değer Ata
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Cüzdan bağlı: {currentAccount ? "Evet" : "Hayır"} | Yükleniyor:{" "}
              {loading ? "Evet" : "Hayır"}
            </p>
          </div>
        )}

        {/* No Counters */}
        {counters.length === 0 && !loading && (
          <div className="card text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Sayaç Bulunamadı
            </h2>
            <p className="text-gray-600 mb-6">
              Henüz hiç sayaç oluşturulmamış. İlk sayacınızı oluşturun!
            </p>
            <button
              className="btn-primary"
              onClick={handleCreateCounter}
              disabled={loading || !currentAccount}
            >
              İlk Sayaç Oluştur
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">İşleminiz gerçekleştiriliyor...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
