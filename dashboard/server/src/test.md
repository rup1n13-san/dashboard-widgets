Parfait ! On va créer tous les modules NestJS et implémenter OpenWeatherMap. 🚀

## 1. Installation des dépendances

```bash
npm install @nestjs/axios axios
npm install -D @types/node
```

## 2. Mise à jour du `.env`

```env
# Application
APP_URL=http://localhost:3000
NODE_ENV=development

# Database
DATABASE_URL=***REMOVED***

# JWT
JWT_SECRET=***REMOVED***
JWT_EXPIRATION=7d

# Mail Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=***REMOVED***
MAIL_PASSWORD=***REMOVED***

# Google OAuth
GOOGLE_CLIENT_ID=***REMOVED***
GOOGLE_CLIENT_SECRET=***REMOVED***
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# OpenWeatherMap API
OPENWEATHER_API_KEY=***REMOVED***
OPENWEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

**Pour obtenir une clé OpenWeatherMap :**
1. Allez sur [openweathermap.org](https://openweathermap.org/api)
2. Créez un compte gratuit
3. Allez dans "API keys"
4. Copiez votre clé API

## 3. Appliquer le nouveau schema Prisma

```bash
npx prisma generate
npx prisma db push
```

## 4. Créer un seed pour Weather Service

**`prisma/seed.ts` :**

```typescript
import { PrismaClient, ServiceType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Créer le service Weather
  const weatherService = await prisma.service.upsert({
    where: { name: 'weather' },
    update: {},
    create: {
      name: 'weather',
      displayName: 'Weather',
      description: 'Get weather information for any city',
      type: ServiceType.PUBLIC,
      requiresAuth: false,
      icon: '🌤️',
    },
  });

  console.log('✅ Weather service created');

  // Créer les widgets pour Weather
  const weatherTodayWidget = await prisma.widget.upsert({
    where: {
      serviceId_name: {
        serviceId: weatherService.id,
        name: 'weather_today',
      },
    },
    update: {},
    create: {
      serviceId: weatherService.id,
      name: 'weather_today',
      displayName: 'Météo du jour',
      description: 'Affiche la météo actuelle pour une ville',
      paramSchema: {
        type: 'object',
        properties: {g²
          city: {
            type: 'string',
            description: 'Nom de la ville',
            default: 'Paris',
          },
          units: {
            type: 'string',
            enum: ['metric', 'imperial'],
            description: 'Unités de mesure',
            default: 'metric',
          },
        },
        required: ['city'],
      },
      refreshRate: 1800, // 30 minutes
    },
  });

  const weatherForecastWidget = await prisma.widget.upsert({
    where: {
      serviceId_name: {
        serviceId: weatherService.id,
        name: 'weather_forecast',
      },
    },
    update: {},
    create: {
      serviceId: weatherService.id,
      name: 'weather_forecast',
      displayName: 'Prévisions semaine',
      description: 'Affiche les prévisions météo pour les 7 prochains jours',
      paramSchema: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description: 'Nom de la ville',
            default: 'Paris',
          },
          units: {
            type: 'string',
            enum: ['metric', 'imperial'],
            description: 'Unités de mesure',
            default: 'metric',
          },
          days: {
            type: 'integer',
            description: 'Nombre de jours (1-7)',
            default: 5,
            minimum: 1,
            maximum: 7,
          },
        },
        required: ['city'],
      },
      refreshRate: 3600, // 1 heure
    },
  });

  console.log('✅ Weather widgets created');
  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Ajoutez dans `package.json` :**

```json
{
  "scripts": {
    "prisma:seed": "ts-node prisma/seed.ts"
  },
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

**Exécutez le seed :**
```bash
npm install -D ts-node
npm run prisma:seed
```

## 5. Module Services

**Créez les fichiers :**

```bash
nest g module services
nest g service services
nest g controller services
```

**`src/modules/services/services.service.ts` :**

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ServiceType } from '@prisma/client';

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  // Récupérer tous les services
  async findAll() {
    return this.prisma.service.findMany({
      include: {
        widgets: true,
        _count: {
          select: {
            widgets: true,
          },
        },
      },
    });
  }

  // Récupérer les services publics (pas besoin d'auth)
  async findPublicServices() {
    return this.prisma.service.findMany({
      where: {
        type: ServiceType.PUBLIC,
        requiresAuth: false,
      },
      include: {
        widgets: true,
      },
    });
  }

  // Récupérer un service par ID
  async findOne(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: {
        widgets: true,
      },
    });

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }

    return service;
  }

  // Récupérer un service par nom
  async findByName(name: string) {
    const service = await this.prisma.service.findUnique({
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

  // Récupérer les services d'un utilisateur
  async findUserServices(userId: string) {
    return this.prisma.userService.findMany({
      where: { userId, isActive: true },
      include: {
        service: {
          include: {
            widgets: true,
          },
        },
      },
    });
  }
}
```

**`src/modules/services/services.controller.ts` :**

```typescript
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ServicesService } from './services.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  @Get()
  async getAllServices() {
    return this.servicesService.findAll();
  }

  @Get('public')
  async getPublicServices() {
    return this.servicesService.findPublicServices();
  }

  @Get('my-services')
  @UseGuards(AuthGuard)
  async getMyServices(@CurrentUser() user: any) {
    return this.servicesService.findUserServices(user.userId);
  }

  @Get(':id')
  async getService(@Param('id') id: string) {
    return this.servicesService.findOne(id);
  }
}
```

**`src/modules/services/services.module.ts` :**

```typescript
import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';

@Module({
  controllers: [ServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
```

## 6. Module Widgets

```bash
nest g module widgets
nest g service widgets
nest g controller widgets
```

**`src/modules/widgets/widgets.service.ts` :**

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WidgetsService {
  constructor(private prisma: PrismaService) {}

  // Récupérer tous les widgets
  async findAll() {
    return this.prisma.widget.findMany({
      include: {
        service: true,
      },
    });
  }

  // Récupérer les widgets d'un service
  async findByService(serviceId: string) {
    return this.prisma.widget.findMany({
      where: { serviceId },
      include: {
        service: true,
      },
    });
  }

  // Récupérer un widget par ID
  async findOne(id: string) {
    const widget = await this.prisma.widget.findUnique({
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
```

**`src/modules/widgets/widgets.controller.ts` :**

```typescript
import { Controller, Get, Param } from '@nestjs/common';
import { WidgetsService } from './widgets.service';

@Controller('widgets')
export class WidgetsController {
  constructor(private widgetsService: WidgetsService) {}

  @Get()
  async getAllWidgets() {
    return this.widgetsService.findAll();
  }

  @Get('service/:serviceId')
  async getWidgetsByService(@Param('serviceId') serviceId: string) {
    return this.widgetsService.findByService(serviceId);
  }

  @Get(':id')
  async getWidget(@Param('id') id: string) {
    return this.widgetsService.findOne(id);
  }
}
```

**`src/modules/widgets/widgets.module.ts` :**

```typescript
import { Module } from '@nestjs/common';
import { WidgetsService } from './widgets.service';
import { WidgetsController } from './widgets.controller';

@Module({
  controllers: [WidgetsController],
  providers: [WidgetsService],
  exports: [WidgetsService],
})
export class WidgetsModule {}
```

## 7. Module Weather (intégration OpenWeatherMap)

```bash
nest g module weather
nest g service weather
nest g controller weather
```

**`src/modules/weather/weather.service.ts` :**

```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  icon: string;
  windSpeed: number;
  clouds: number;
  units: string;
}

interface ForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}

@Injectable()
export class WeatherService {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.apiKey = this.configService.get<string>('OPENWEATHER_API_KEY') || '';
    this.baseUrl = this.configService.get<string>('OPENWEATHER_BASE_URL') || 'https://api.openweathermap.org/data/2.5';
  }

  // Récupérer la météo actuelle
  async getCurrentWeather(city: string, units: string = 'metric'): Promise<WeatherData> {
    try {
      const url = `${this.baseUrl}/weather`;
      const response = await firstValueFrom(
        this.httpService.get(url, {
          params: {
            q: city,
            units,
            appid: this.apiKey,
          },
        }),
      );

      const data = response.data;

      return {
        city: data.name,
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        description: data.weather[0].description,
        icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
        windSpeed: data.wind.speed,
        clouds: data.clouds.all,
        units: units === 'metric' ? '°C' : '°F',
      };
    } catch (error) {
      throw new BadRequestException(`Failed to fetch weather for ${city}: ${error.message}`);
    }
  }

  // Récupérer les prévisions
  async getForecast(city: string, days: number = 5, units: string = 'metric'): Promise<ForecastDay[]> {
    try {
      const url = `${this.baseUrl}/forecast`;
      const response = await firstValueFrom(
        this.httpService.get(url, {
          params: {
            q: city,
            units,
            appid: this.apiKey,
            cnt: days * 8, // API retourne des données toutes les 3h
          },
        }),
      );

      const data = response.data;

      // Regrouper par jour
      const dailyData: { [key: string]: any[] } = {};

      data.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000).toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = [];
        }
        dailyData[date].push(item);
      });

      // Créer les prévisions quotidiennes
      const forecast: ForecastDay[] = Object.entries(dailyData)
        .slice(0, days)
        .map(([date, items]) => {
          const temps = items.map((item) => item.main.temp);
          const descriptions = items.map((item) => item.weather[0].description);
          const icons = items.map((item) => item.weather[0].icon);

          return {
            date,
            tempMin: Math.round(Math.min(...temps)),
            tempMax: Math.round(Math.max(...temps)),
            description: descriptions[0], // Description la plus fréquente
            icon: `https://openweathermap.org/img/wn/${icons[0]}@2x.png`,
            humidity: Math.round(items.reduce((sum, item) => sum + item.main.humidity, 0) / items.length),
            windSpeed: items[0].wind.speed,
          };
        });

      return forecast;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch forecast for ${city}: ${error.message}`);
    }
  }
}
```

**`src/modules/weather/weather.controller.ts` :**

```typescript
import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  @Get('current')
  async getCurrentWeather(
    @Query('city') city: string,
    @Query('units') units: string = 'metric',
  ) {
    if (!city) {
      throw new BadRequestException('City parameter is required');
    }

    return this.weatherService.getCurrentWeather(city, units);
  }

  @Get('forecast')
  async getForecast(
    @Query('city') city: string,
    @Query('days') days: string = '5',
    @Query('units') units: string = 'metric',
  ) {
    if (!city) {
      throw new BadRequestException('City parameter is required');
    }

    const numDays = parseInt(days, 10);
    if (isNaN(numDays) || numDays < 1 || numDays > 7) {
      throw new BadRequestException('Days must be between 1 and 7');
    }

    return this.weatherService.getForecast(city, numDays, units);
  }
}
```

**`src/modules/weather/weather.module.ts` :**

```typescript
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { WeatherService } from './weather.service';
import { WeatherController } from './weather.controller';

@Module({
  imports: [HttpModule],
  controllers: [WeatherController],
  providers: [WeatherService],
  exports: [WeatherService],
})
export class WeatherModule {}
```

## 8. Module About (pour le fichier about.json)

```bash
nest g module about
nest g controller about
```

**`src/modules/about/about.controller.ts` :**

```typescript
import { Controller, Get, Req } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Request } from 'express';

@Controller()
export class AboutController {
  constructor(private prisma: PrismaService) {}

  @Get('about.json')
  async getAbout(@Req() req: Request) {
    // Récupérer tous les services avec leurs widgets
    const services = await this.prisma.service.findMany({
      include: {
        widgets: true,
      },
    });

    // Formater pour le about.json
    const formattedServices = services.map((service) => ({
      name: service.name,
      widgets: service.widgets.map((widget) => ({
        name: widget.name,
        description: widget.description,
        params: this.formatParams(widget.paramSchema as any),
      })),
    }));

    return {
      client: {
        host: req.ip || req.socket.remoteAddress,
      },
      server: {
        current_time: Math.floor(Date.now() / 1000), // Unix timestamp
        services: formattedServices,
      },
    };
  }

  private formatParams(schema: any): any[] {
    if (!schema || !schema.properties) return [];

    return Object.entries(schema.properties).map(([name, prop]: [string, any]) => ({
      name,
      type: prop.type,
    }));
  }
}
```

**`src/modules/about/about.module.ts` :**

```typescript
import { Module } from '@nestjs/common';
import { AboutController } from './about.controller';

@Module({
  controllers: [AboutController],
})
export class AboutModule {}
```

## 9. Mettre à jour `app.module.ts`

**`src/app.module.ts` :**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import * as Joi from 'joi';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { ServicesModule } from './modules/services/services.module';
import { WidgetsModule } from './modules/widgets/widgets.module';
import { WeatherModule } from './modules/weather/weather.module';
import { AboutModule } from './modules/about/about.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'production', 'test'),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION: Joi.string().default('7d'),
        MAIL_HOST: Joi.string().required(),
        MAIL_PORT: Joi.number().default(587),
        MAIL_USER: Joi.string().required(),
        MAIL_PASSWORD: Joi.string().required(),
        GOOGLE_CLIENT_ID: Joi.string().required(),
        GOOGLE_CLIENT_SECRET: Joi.string().required(),
        GOOGLE_CALLBACK_URL: Joi.string().required(),
        OPENWEATHER_API_KEY: Joi.string().required(),
        OPENWEATHER_BASE_URL: Joi.string().default('https://api.openweathermap.org/data/2.5'),
      }),
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    ServicesModule,
    WidgetsModule,
    WeatherModule,
    AboutModule,
  ],
})
export class AppModule {}
```

## 10. Tests avec Postman

### Tester l'API Weather

**1. Météo actuelle :**
```
GET http://localhost:3000/weather/current?city=Paris&units=metric
```

**Réponse attendue :**
```json
{
  "city": "Paris",
  "temperature": 15,
  "feelsLike": 13,
  "humidity": 72,
  "pressure": 1015,
  "description": "nuageux",
  "icon": "https://openweathermap.org/img/wn/04d@2x.png",
  "windSpeed": 4.5,
  "clouds": 75,
  "units": "°C"
}
```

**2. Prévisions :**
```
GET http://localhost:3000/weather/forecast?city=Paris&days=5&units=metric
```

**3. Lister les services :**
```
GET http://localhost:3000/services
```

**4. Lister les widgets :**
```
GET http://localhost:3000/widgets
```

**5. About.json :**
```
GET http://localhost:3000/about.json
```
// main.ts
app.enableCors({
  origin: 'http://localhost:5173', // URL de votre React app (Vite)
  credentials: true,
});