import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  //Création du service Trello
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

  // creation ou mise à jour du service
  const githubService = await prisma.service.upsert({
    where: { name: 'github' },
    update: {},
    create: {
      name: 'github',
      displayName: 'GitHub',
      type: 'developer',
      requireAuth: false,
      authType: null,
      apiBaseUrl: 'https://api.github.com',
      widgets: {
        create: [
          {
            name: 'last_repositories',
            displayName: 'Derniers dépôts',
            description:
              'Affiche les dépôts publics récents d’un utilisateur GitHub',
            endpoint: '/user/repos',
            configSchema: {
              type: 'object',
              properties: {
                username: { type: 'string', title: 'utilisateur GitHub' },
              },
              required: ['username'],
            },
            refreshRate: 300,
          },
          {
            name: 'last_commits',
            displayName: 'Derniers commits',
            description: 'Affiche les derniers commits d’un dépôt spécifique',
            endpoint: '/github/commits',
            configSchema: {
              type: 'object',
              properties: {
                owner: { type: 'string', title: 'Propriétaire du dépôt' },
                repo: { type: 'string', title: 'Nom du dépôt' },
              },
              required: ['owner', 'repo'],
            },
            refreshRate: 180,
          },
          {
            name: 'pull_requests',
            displayName: 'Pull Requests',
            description: 'Affiche les pull requests ouvertes d’un dépôt GitHub',
            endpoint: '/github/pulls',
            configSchema: {
              type: 'object',
              properties: {
                owner: { type: 'string', title: 'Propriétaire du dépôt' },
                repo: { type: 'string', title: 'Nom du dépôt' },
              },
              required: ['owner', 'repo'],
            },
            refreshRate: 300,
          },
        ],
      },
    },
    include: { widgets: true },
  });
  console.log(' Github service added successfully: ');
  console.log(githubService);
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

  console.log(youtubeService);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
