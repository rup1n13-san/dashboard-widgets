import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class WidgetsService {
  constructor(private readonly prisma: PrismaService) {}

  // Récupérer tous les widgets
  async findAll() {
    const widgets = await this.prisma.prismaClient.widget.findMany({
      include: {
        service: true,
      },
    });

    return widgets;
  }

  //Recuperer les widgets d'un service
  async findByService(serviceId: string) {
    return await this.prisma.prismaClient.widget.findMany({
      where: { serviceId },
      include: {
        service: true,
      },
    });
  }

  // Récupérer un widget par ID
  async findOne(id: string) {
    const widget = await this.prisma.prismaClient.widget.findUnique({
      where: { id },
      include: {
        service: true,
      },
    });

    if (!widget) {
      throw new NotFoundException(`Widget with ID ${id} not found`);
    }

    return widget;
  }
}
