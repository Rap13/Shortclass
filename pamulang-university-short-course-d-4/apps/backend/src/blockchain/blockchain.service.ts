import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { createPublicClient, http } from "viem";
import { avalancheFuji } from "viem/chains";
import { SIMPLE_STORAGE_ABI } from "./simple-storage.abi";

@Injectable()
export class BlockchainService {
  private client;
  private contractAddress: `0x${string}`;

  constructor() {
    this.client = createPublicClient({
      chain: avalancheFuji,
      transport: http("https://api.avax-test.network/ext/bc/C/rpc", {
        timeout: 10_000,
      }),
    });

    // GANTI dengan address hasil deploy kamu
    this.contractAddress = "0xf4f1e41a50dbf0927beed5c062d54bceb951676f";
  }

  private handleRpcError(error: any): never {
    const message = error?.message?.toLowerCase() || "";

    if (message.includes("timeout")) {
      throw new ServiceUnavailableException(
        "RPC timeout. Silakan coba lagi nanti."
      );
    }

    throw new InternalServerErrorException(
      "Terjadi kesalahan membaca blockchain."
    );
  }

  // ============================
  // READ VALUE (WAJIB)
  // ============================
  async getLatestValue() {
    try {
      const value = await this.client.readContract({
        address: this.contractAddress,
        abi: SIMPLE_STORAGE_ABI,
        functionName: "getValue",
      });

      return { value: value.toString() };
    } catch (error) {
      this.handleRpcError(error);
    }
  }

  // ============================
  // READ EVENTS (OPTIONAL, AMAN)
  // ============================
  async getValueUpdatedEvents() {
    try {
      const latestBlock = await this.client.getBlockNumber();

      const events = await this.client.getLogs({
        address: this.contractAddress,
        event: {
          type: "event",
          name: "ValueUpdated",
          inputs: [
            { name: "newValue", type: "uint256", indexed: false },
          ],
        },
        fromBlock: latestBlock - 5_000n, // ✅ RPC friendly
        toBlock: "latest",
      });

      return events.map((event) => ({
        blockNumber: event.blockNumber?.toString(),
        value: event.args.newValue.toString(),
        txHash: event.transactionHash,
      }));
    } catch (error) {
      // 🔥 EVENTS TIDAK BOLEH BIKIN API GAGAL
      console.error("getValueUpdatedEvents error:", error);
      return [];
    }
  }
}
