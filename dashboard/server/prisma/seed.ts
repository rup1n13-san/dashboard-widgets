import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Weather service...');

  // Création ou mise à jour du service Weather
  const weatherService = await prisma.service.upsert({
    where: { name: 'weather' },
    update: {},
    create: {
      name: 'weather',
      displayName: 'Weather',
      type: 'public',
      requireAuth: false,
      authType: null,
      apiBaseUrl: 'https://api.openweathermap.org/data/2.5',
      widgets: {
        create: [
          {
            name: 'weather_today',
            displayName: 'Météo du jour',
            description: 'Affiche la météo actuelle pour une ville donnée',
            endpoint: '/weather/today',
            configSchema: {
              type: 'object',
              properties: {
                city: {
                  type: 'string',
                  title: 'Ville',
                  description: 'Nom de la ville',
                  default: 'Paris',
                },
                units: {
                  type: 'string',
                  enum: ['metric', 'imperial'],
                  title: 'Unités',
                  description: 'Unités de mesure',
                  default: 'metric',
                },
              },
              required: ['city'],
            },
            refreshRate: 300, // 5 minutes
          },
          {
            name: 'weather_forecast',
            displayName: 'Prévisions météo (5 jours)',
            endpoint: '/weather/forecast',
            configSchema: {
              type: 'object',
              properties: {
                city: {
                  type: 'string',
                  title: 'Ville',
                  description: 'Nom de la ville',
                  default: 'Paris',
                },
                units: {
                  type: 'string',
                  enum: ['metric', 'imperial'],
                  title: 'Unités',
                  description: 'Unités de mesure',
                  default: 'metric',
                },
                days: {
                  type: 'integer',
                  title: 'Nombre de jours',
                  description: 'Nombre de jours (1 à 7)',
                  default: 5,
                  minimum: 1,
                  maximum: 7,
                },
              },
              required: ['city'],
            },
            refreshRate: 3600, // 1 heure
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log('Weather service and widgets added successfully:');
  console.log(weatherService);
}

main()
  .catch((e) => {
    console.error('Error seeding Weather service:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
