import { Controller, Get } from "@nestjs/common";
import { BlockchainService } from "./blockchain.service";

@Controller("blockchain")
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get("value")
  async getValue() {
    return this.blockchainService.getLatestValue();
  }

  @Get("events")
  async getEvents() {
    // Dipanggil tanpa argumen untuk sinkronisasi dengan service
    return this.blockchainService.getValueUpdatedEvents();
  }
}