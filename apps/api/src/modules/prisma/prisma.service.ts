import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private client: { $connect?: () => Promise<void>; $disconnect?: () => Promise<void> } | null = null;

  async onModuleInit() {
    const prisma = (await import("@prisma/client")) as {
      PrismaClient?: new () => { $connect?: () => Promise<void>; $disconnect?: () => Promise<void> };
    };

    if (prisma.PrismaClient) {
      this.client = new prisma.PrismaClient();
      await this.client.$connect?.();
    }
  }

  async onModuleDestroy() {
    await this.client?.$disconnect?.();
  }
}
