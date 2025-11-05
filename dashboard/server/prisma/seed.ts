import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // 🔹 Création du service Trello
  const trelloService = await prisma.service.upsert({
    where: { name: 'trello' },
    update: {},
    create: {
      name: 'trello',
      displayName: 'Trello',
      type: 'productivity',
      requireAuth: true,
      authType: 'oauth2',
      apiBaseUrl: 'https://api.trello.com/1',
      widgets: {
        create: [
          {
            name: 'boards',
            displayName: 'Mes tableaux Trello',
            description:
              'Affiche la liste des tableaux Trello de l’utilisateur',
            endpoint: '/members/me/boards',
            configSchema: {},
            refreshRate: 60,
          },
          {
            name: 'cards',
            displayName: 'Cartes récentes',
            description: 'Affiche les cartes les plus récentes d’un tableau',
            endpoint: '/boards/{boardId}/cards',
            configSchema: {
              type: 'object',
              properties: {
                boardId: { type: 'string', title: 'ID du tableau' },
              },
              required: ['boardId'],
            },
            refreshRate: 120,
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log(' Service Trello ajouté avec ses widgets :');
  console.log(trelloService);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
