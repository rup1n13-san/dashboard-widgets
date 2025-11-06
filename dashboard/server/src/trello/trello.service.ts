import { HttpService } from '@nestjs/axios';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TrelloService {
  private readonly trelloApiUrl = 'https://api.trello.com/1';

  constructor(
    private readonly prisma: PrismaService,
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  // Sauvegarde ou met à jour la connexion d’un utilisateur
  async saveConnection(
    userId: string,
    accessToken: string,
    refreshToken?: string,
  ) {
    const service = await this.prisma.prismaClient.service.findUnique({
      where: { name: 'trello' },
    });

    if (!service)
      throw new InternalServerErrorException('Service Trello non trouvé');

    // Recherche d'une connexion existante
    const existingConnection = await this.prisma.serviceConnection.findFirst({
      where: {
        AND: [{ userId: userId }, { serviceId: service.id }],
      },
    });

    if (existingConnection) {
      // Mise à jour si la connexion existe
      return this.prisma.serviceConnection.update({
        where: { id: existingConnection.id },
        data: {
          accessToken,
          refreshToken,
          updatedAt: new Date(),
        },
      });
    } else {
      // Création d'une nouvelle connexion
      return this.prisma.serviceConnection.create({
        data: {
          userId,
          serviceId: service.id,
          accessToken,
          refreshToken,
        },
      });
    }
  }

  // Récupère les tableaux (boards) Trello de l'utilisateur
  async getBoards(userId: string) {
    const connection = await this.getUserConnection(userId);
    const apiKey = this.config.get<string>('TRELLO_CLIENT_ID');
    const url = `${this.trelloApiUrl}/members/me/boards?key=${apiKey}&token=${connection.accessToken}`;
    const response = await firstValueFrom(this.http.get(url));
    return response.data;
  }

  // Récupère les cartes (cards) d'un tableau Trello
  async getCards(userId: string, boardId: string) {
    const connection = await this.getUserConnection(userId);
    const apiKey = this.config.get<string>('TRELLO_CLIENT_ID');
    const url = `${this.trelloApiUrl}/boards/${boardId}/cards?key=${apiKey}&token=${connection.accessToken}`;
    const response = await firstValueFrom(this.http.get(url));
    return response.data;
  }

  // 🔹 Vérifie la connexion Trello de l’utilisateur
  private async getUserConnection(userId: string) {
    const service = await this.prisma.prismaClient.service.findUnique({
      where: { name: 'trello' },
    });
    if (!service)
      throw new InternalServerErrorException('Service Trello non trouvé');

    const connection =
      await this.prisma.prismaClient.serviceConnection.findFirst({
        where: { userId, serviceId: service.id },
      });
    if (!connection)
      throw new InternalServerErrorException(
        'Utilisateur non connecté à Trello',
      );

    return connection;
  }
}
