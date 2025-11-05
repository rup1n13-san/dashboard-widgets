import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TrelloService {
  private readonly trelloApiUrl = 'https://api.trello.com/1';

  constructor(
    private readonly prisma: PrismaService,
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  // 🔹 Sauvegarde ou met à jour la connexion d'un utilisateur avec Trello
  async saveConnection(
    userId: string,
    accessToken: string,
    refreshToken?: string,
  ) {
    const service = await this.prisma.service.findUnique({
      where: { name: 'trello' },
    });

    if (!service) {
      throw new InternalServerErrorException('Service Trello non trouvé');
    }

    // ✅ Correction de la syntaxe pour MongoDB
    return this.prisma.serviceConnection.upsert({
      where: {
        userId_serviceId: {
          userId: userId,
          serviceId: service.id,
        },
      },
      update: {
        accessToken,
        refreshToken,
        updatedAt: new Date(),
      },
      create: {
        userId,
        serviceId: service.id,
        accessToken,
        refreshToken,
      },
    });
  }

  // 🔹 Récupère les tableaux (boards) Trello de l'utilisateur
  async getBoards(userId: string) {
    const connection = await this.getUserConnection(userId);
    const apiKey = this.config.get<string>('TRELLO_CLIENT_ID');

    const url = `${this.trelloApiUrl}/members/me/boards?key=${apiKey}&token=${connection.accessToken}`;

    const response = await firstValueFrom(this.http.get(url));
    return response.data;
  }

  // 🔹 Récupère les cartes (cards) d'un tableau Trello
  async getCards(userId: string, boardId: string) {
    const connection = await this.getUserConnection(userId);
    const apiKey = this.config.get<string>('TRELLO_CLIENT_ID');

    const url = `${this.trelloApiUrl}/boards/${boardId}/cards?key=${apiKey}&token=${connection.accessToken}`;

    const response = await firstValueFrom(this.http.get(url));
    return response.data;
  }

  // 🔹 Vérifie et renvoie la connexion utilisateur au service Trello
  private async getUserConnection(userId: string) {
    const service = await this.prisma.service.findUnique({
      where: { name: 'trello' },
    });

    if (!service) {
      throw new InternalServerErrorException('Service Trello non trouvé');
    }

    const connection = await this.prisma.serviceConnection.findFirst({
      where: { userId, serviceId: service.id },
    });

    if (!connection) {
      throw new InternalServerErrorException(
        'Utilisateur non connecté à Trello',
      );
    }

    return connection;
  }
}
