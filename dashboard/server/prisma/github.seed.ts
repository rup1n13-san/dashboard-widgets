import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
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
            endpoint: '/github/repositories',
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

  console.log('Service GitHub ajouté avec ses widgets :');
  console.log(githubService);
  // console.table(githubService.widgets.map((w) => ({
  //   name: w.name,
  //   endpoint: w.endpoint,
  //   refreshRate: w.refreshRate,
  // })));
}

main()
  .catch((e) => {
    console.error('Erreur lors du seed GitHub :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// await prisma.service.create({
//     data: {
//         name: 'github',
//         displayName: 'GitHub',
//         type: 'developer',
//         requireAuth: false,
//         apiBaseUrl: 'https://api.github.com',
//         widgets: {
//         create: [
//             {
//             name: 'last_repositories',
//             displayName: 'Derniers dépôts',
//             description: 'Liste les dépôts récents d’un utilisateur',
//             endpoint: '/github/repositories',
//             },
//             {
//             name: 'last_commits',
//             displayName: 'Derniers commits',
//             description: 'Liste les derniers commits d’un dépôt',
//             endpoint: '/github/commits',
//             },
//             {
//             name: 'pull_requests',
//             displayName: 'Pull Requests',
//             description: 'Liste les pull requests ouvertes d’un dépôt',
//             endpoint: '/github/pulls',
//             },
//         ],
//         },
//     },
// });
