import { SuiClient } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import { COUNTER_PACKAGE_ID, SUI_RPC_URL } from "@/constants/config";
import { CounterObject } from "@/types/counter";

export class CounterService {
  private client: SuiClient;

  constructor() {
    this.client = new SuiClient({
      url: SUI_RPC_URL,
    });
  }

  async getCounterObjects(): Promise<CounterObject[]> {
    try {
      const objects = await this.client.getOwnedObjects({
        owner: "0x0", // Bu kısmı dinamik olarak değiştireceğiz
        filter: {
          StructType: `${COUNTER_PACKAGE_ID}::counter::Counter`,
        },
        options: {
          showContent: true,
        },
      });

      return objects.data as CounterObject[];
    } catch (error) {
      console.error("Error fetching counter objects:", error);
      return [];
    }
  }

  async getAllCounterObjects(): Promise<CounterObject[]> {
    try {
      // Tüm Counter objelerini getirmek için getOwnedObjects kullanılıyor
      const result = await this.client.getOwnedObjects({
        owner: "0x0", // Placeholder - gerçek kullanımda dinamik olacak
        filter: {
          StructType: `${COUNTER_PACKAGE_ID}::counter::Counter`,
        },
        options: {
          showContent: true,
        },
      });

      return result.data as CounterObject[];
    } catch (error) {
      console.error("Error fetching all counter objects:", error);
      return [];
    }
  }

  createIncrementTx(counterId: string): Transaction {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::increment`,
      arguments: [tx.object(counterId)],
    });
    return tx;
  }

  createDecrementTx(counterId: string): Transaction {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::decrement`,
      arguments: [tx.object(counterId)],
    });
    return tx;
  }

  createResetTx(counterId: string): Transaction {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::reset`,
      arguments: [tx.object(counterId)],
    });
    return tx;
  }

  createSetValueTx(counterId: string, value: number): Transaction {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::set_value`,
      arguments: [tx.object(counterId), tx.pure.u64(value)],
    });
    return tx;
  }

  createCounterTx(): Transaction {
    const tx = new Transaction();
    tx.moveCall({
      target: `${COUNTER_PACKAGE_ID}::counter::create`,
      arguments: [],
    });
    return tx;
  }
}
