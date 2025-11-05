import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit {
  public prismaClient: PrismaClient;

  constructor() {
    this.prismaClient = new PrismaClient();
  }

  async onModuleInit() {
    await this.prismaClient.$connect();
  }

  async onModuleDestroy() {
    await this.prismaClient.$disconnect();
  }

  // Exposer les modèles directement aussi pour le code Trello
  get service() {
    return this.prismaClient.service;
  }

  get serviceConnection() {
    return this.prismaClient.serviceConnection;
  }

  get user() {
    return this.prismaClient.user;
  }

  get widget() {
    return this.prismaClient.widget;
  }

  get widgetInstance() {
    return this.prismaClient.widgetInstance;
  }
}
