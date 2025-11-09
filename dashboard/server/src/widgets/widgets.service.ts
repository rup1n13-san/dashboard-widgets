import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWidgetInstanceDto } from './dto/create-widget-instance.dto';
import { UpdateWidgetInstanceDto } from './dto/update-widget-instance.dto';

@Injectable()
export class WidgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.prismaClient.widget.findMany();
  }

  async findOne(id: string) {
    const widget = await this.prisma.prismaClient.widget.findUnique({
      where: { id },
    });
    if (!widget) throw new NotFoundException('Widget not found');
    return widget;
  }

  async findByService(serviceId: string) {
    return this.prisma.prismaClient.widget.findMany({
      where: { serviceId },
    });
  }

  // Widget Instances
  async getUserWidgetInstances(userId: string) {
    try {
      return await this.prisma.prismaClient.widgetInstance.findMany({
        where: {
          userId,
        },
        select: {
          id: true,
          userId: true,
          widgetId: true,
          config: true,
          refreshRate: true,
          lastData: true,
          lastFetchedAt: true,
          createdAt: true,
          updatedAt: true,
          widget: {
            select: {
              id: true,
              name: true,
              displayName: true,
              description: true,
              endpoint: true,
              configSchema: true,
              refreshRate: true,
              service: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('Error fetching widget instances:', error);
      throw error;
    }
  }

  async createWidgetInstance(userId: string, dto: CreateWidgetInstanceDto) {
    // Validate userId
    if (!userId) {
      console.error('createWidgetInstance called without userId, dto=', dto);
      throw new UnauthorizedException(
        'User must be authenticated to add widget instances',
      );
    }
    // Verify widget exists
    const widget = await this.prisma.prismaClient.widget.findUnique({
      where: { id: dto.widgetId },
      include: { service: true },
    });
    if (!widget) throw new NotFoundException('Widget not found');

    // Create instance with default refresh rate if not provided
    return this.prisma.prismaClient.widgetInstance.create({
      data: {
        user: {
          connect: { id: userId },
        },
        widget: {
          connect: { id: dto.widgetId },
        },
        config: dto.config || {},
        refreshRate: dto.refreshRate ?? widget.refreshRate ?? 600, // default 10 minutes
      },
      include: {
        widget: {
          include: {
            service: true,
          },
        },
      },
    });
  }

  async updateWidgetInstance(
    id: string,
    userId: string,
    dto: UpdateWidgetInstanceDto,
  ) {
    // Verify instance exists and belongs to user
    const exists = await this.prisma.prismaClient.widgetInstance.findFirst({
      where: { id, userId },
    });
    if (!exists) throw new NotFoundException('Widget instance not found');

    return this.prisma.prismaClient.widgetInstance.update({
      where: { id },
      data: dto,
      include: {
        widget: {
          include: {
            service: true,
          },
        },
      },
    });
  }

  async deleteWidgetInstance(id: string, userId: string) {
    // Verify instance exists and belongs to user
    const exists = await this.prisma.prismaClient.widgetInstance.findFirst({
      where: { id, userId },
    });
    if (!exists) throw new NotFoundException('Widget instance not found');

    await this.prisma.prismaClient.widgetInstance.delete({
      where: { id },
    });
  }

  // Get widget counts by service for a user
  async getWidgetCountsByService(userId: string) {
    const counts = await this.prisma.prismaClient.service.findMany({
      where: {
        // Only services that have widgets
        widgets: {
          some: {},
        },
      },
      select: {
        id: true,
        name: true,
        displayName: true,
        _count: {
          select: {
            // Total available widgets for this service
            widgets: true,
          },
        },
        // Count of actual instances this user has
        widgets: {
          include: {
            instances: {
              where: {
                userId,
              },
            },
          },
        },
      },
    });

    // Transform to add instance count
    return counts.map((service) => ({
      id: service.id,
      name: service.name,
      displayName: service.displayName,
      totalWidgets: service._count.widgets,
      activeInstances: service.widgets.reduce(
        (sum, widget) => sum + widget.instances.length,
        0,
      ),
    }));
  }
}
