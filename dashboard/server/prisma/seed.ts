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
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
