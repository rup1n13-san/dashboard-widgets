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

  const googleSearchService = await prisma.service.upsert({
    where: { name: 'google_web_search' },
    update: {},
    create: {
      name: 'google_web_search',
      displayName: 'Google Web Search',
      type: 'search',
      requireAuth: false,
      authType: 'none',
      apiBaseUrl: 'https://www.googleapis.com/customsearch/v1',
      widgets: {
        create: [
          {
            name: 'web_search',
            displayName: 'Recherche Web',
            description:
              'Effectue une recherche web via Google Custom Search API',
            endpoint: '',
            configSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  title: 'Requête de recherche',
                  description: 'Les mots-clés à rechercher',
                  minLength: 1,
                },
                num: {
                  type: 'integer',
                  title: 'Nombre de résultats',
                  description: 'Nombre de résultats à retourner (1-10)',
                  minimum: 1,
                  maximum: 10,
                  default: 10,
                },
                start: {
                  type: 'integer',
                  title: 'Index de départ',
                  description: 'Index du premier résultat (pagination)',
                  minimum: 1,
                  default: 1,
                },
              },
              required: ['query'],
            },
            refreshRate: 0,
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log('Service Google Web Search ajouté avec son widget :');
  console.log(googleSearchService);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
