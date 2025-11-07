import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
// import { CreateServiceDto } from './dtos/create.service.dto';
// import { UpdateServiceDto } from './dtos/update.service.dto';

@Injectable()
export class ServiceService {
  constructor(private readonly prisma: PrismaService) {}

  // async create(createServiceDto: CreateServiceDto) {
  //     return this.prisma.prismaClient.service.create({
  //     data: createServiceDto,
  //     });
  // }
  // recuperer tous les services
  async findAll() {
    return this.prisma.prismaClient.service.findMany({
      include: {
        widgets: true,
        serviceConnection: true,
        _count: {
          select: {
            widgets: true,
          },
        },
      },
    });
  }

  // recuperer les services publics

  async findPublicServices() {
    return this.prisma.prismaClient.service.findMany({
      where: {
        type: 'PUBLIC',
        requireAuth: false,
      },
      include: {
        widgets: true,
      },
    });
  }

  //   recuperer un service par id
  async findOne(id: string) {
    const service = await this.prisma.prismaClient.service.findUnique({
      where: { id },
      include: {
        widgets: true,
        // serviceConnection: true,
      },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  // recuperer les services connectés avec leurs widgets et instances
  async findConnectedServices(userId: string) {
    const services = await this.prisma.prismaClient.service.findMany({
      where: {
        serviceConnection: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        widgets: {
          include: {
            instances: {
              where: {
                userId: userId,
              },
            },
          },
        },
        serviceConnection: {
          where: {
            userId: userId,
          },
        },
        _count: {
          select: {
            widgets: true,
          },
        },
      },
    });

    // Transform response to include widget instance counts
    return services.map((service) => ({
      ...service,
      totalWidgets: service._count.widgets,
      activeInstances: service.widgets.reduce(
        (sum, widget) => sum + widget.instances.length,
        0,
      ),
    }));
  }

  // Get OAuth connect URL for a service
  async getServiceConnectUrl(
    serviceId: string,
    userId: string,
  ): Promise<{ url: string }> {
    const service = await this.prisma.prismaClient.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }

    switch (service.name) {
      case 'github':
        return {
          url: `http://localhost:3000/github/connect?state=${userId}`,
        };
      // Add cases for other OAuth services
      default:
        throw new NotFoundException(
          `Connect URL not available for service ${service.name}`,
        );
    }
  }

  // recuperer service par son nom
  async findByName(name: string) {
    const service = await this.prisma.prismaClient.service.findUnique({
      where: { name },
      include: {
        widgets: true,
      },
    });

    if (!service) {
      throw new NotFoundException(`Service ${name} not found`);
    }

    return service;
  }

  // Récupérer les services d'un user

  // async update(id: string, updateServiceDto: UpdateServiceDto) {
  //     const service = await this.prisma.prismaClient.service.update({
  //     where: { id },
  //     data: updateServiceDto,
  //     });
  //     return service;
  // }

  async remove(id: string) {
    await this.prisma.prismaClient.service.delete({
      where: { id },
    });
    return { message: 'Service deleted successfull' };
  }
}
