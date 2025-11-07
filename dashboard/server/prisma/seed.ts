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
    where: { name: 'google' },
    update: {},
    create: {
      name: 'google',
      displayName: 'Google',
      type: 'utility',
      requireAuth: false,
      authType: 'none',
      apiBaseUrl: 'https://www.googleapis.com',
      widgets: {
        create: [
          {
            name: 'web_search',
            displayName: 'Recherche Web',
            description:
              'Effectue une recherche web via Google Custom Search API',
            endpoint: '/customsearch/v1',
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
            name: 'notifications',
            displayName: 'Notifications GitHub',
            description:
              "Affiche les notifications GitHub de l'utilisateur connecté",
            endpoint: '/github/notifications',
            configSchema: {
              type: 'object',
              properties: {
                all: {
                  type: 'boolean',
                  title: 'Inclure toutes les notifications (all)',
                },
                participating: {
                  type: 'boolean',
                  title: 'Participating seulement',
                },
              },
              required: [],
            },
            refreshRate: 60,
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log(' Github service added successfully: ');
  console.log(githubService);

  const zenQuotesService = await prisma.service.upsert({
    where: { name: 'zenquotes' },
    update: {},
    create: {
      name: 'zenquotes',
      displayName: 'Zen Quotes',
      type: 'education',
      requireAuth: false,
      authType: 'none',
      apiBaseUrl: 'https://zenquotes.io/api',
      widgets: {
        create: [
          {
            name: 'random_quote',
            displayName: 'Citation du jour',
            description:
              'Affiche une citation inspirante aléatoire tirée de ZenQuotes.io',
            endpoint: '/random',
            configSchema: {
              type: 'object',
              properties: {
                keyword: {
                  type: 'string',
                  title: 'Mot-clé (optionnel)',
                  description:
                    'Filtrer les citations par mot-clé (ex: happiness, success)',
                },
              },
              required: [],
            },
            refreshRate: 3600,
          },
        ],
      },
    },
    include: { widgets: true },
  });

  console.log('Service ZenQuotes ajouté avec succès :');
  console.log(zenQuotesService);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
