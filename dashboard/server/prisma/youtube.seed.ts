import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const youtubeService = await prisma.service.upsert({
    where: { name: 'youtube' },
    update: {},
    create: {
      name: 'youtube',
      displayName: 'YouTube',
      type: 'video',
      requireAuth: true,
      authType: 'oauth2',
      apiBaseUrl: 'https://www.googleapis.com/youtube/v3',
      widgets: {
        create: [
          {
            name: 'channel_stats',
            displayName: 'Statistiques de la chaîne',
            description: 'Affiche les statistiques de la chaîne YouTube',
            endpoint: '/youtube/stats',
            configSchema: {
              type: 'object',
              properties: {
                channelId: {
                  type: 'string',
                  title: 'ID de la chaîne YouTube',
                },
              },
              required: ['channelId'],
            },
            refreshRate: 300,
          },
          {
            name: 'latest_videos',
            displayName: 'Dernières vidéos',
            description: 'Affiche les dernières vidéos de la chaîne',
            endpoint: '/youtube/videos',
            configSchema: {
              type: 'object',
              properties: {
                channelId: {
                  type: 'string',
                  title: 'ID de la chaîne YouTube',
                },
              },
              required: ['channelId'],
            },
            refreshRate: 300,
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log('✅ Service YouTube ajouté avec ses widgets :');
  console.log(youtubeService);
}

main()
  .catch((e) => {
    console.error('❌ Erreur pendant le seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
