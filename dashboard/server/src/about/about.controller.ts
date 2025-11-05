import { Controller, Get, Req } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Request } from 'express';

@Controller()
export class AboutController {
  constructor(private prisma: PrismaService) {}

  @Get('about.json')
  async getAbout(@Req() req: Request) {
    const clientIp =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';

    const currentTime = Math.floor(Date.now() / 1000);

    // Récupère tous les services avec leurs widgets
    const services = await this.prisma.service.findMany({
      include: { widgets: true },
    });

    const formattedServices = services.map((service) => ({
      name: service.name,
      widgets: service.widgets.map((w) => {
        // Si le widget a un configSchema valide
        const schema = w.configSchema as any;

        let params: any[] = [];

        //  Convertit ton schéma JSON en liste de paramètres lisibles
        if (schema?.type === 'object' && schema?.properties) {
          params = Object.entries(schema.properties).map(
            ([key, value]: any) => ({
              name: key,
              type: value.type,
              title: value.title || key,
            }),
          );
        }

        return {
          name: w.name,
          description: w.description,
          params,
        };
      }),
    }));

    return {
      client: { host: clientIp },
      server: {
        current_time: currentTime,
        services: formattedServices,
      },
    };
  }
}
