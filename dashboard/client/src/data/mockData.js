export const mockServices = [
    {
        id: 'trello',
        name: 'Trello',
        icon: 'TR',
        color: '#0079BF',
        isConnected: true,
        widgetCount: 3
    },
    {
        id: 'github',
        name: 'GitHub',
        icon: 'GI',
        color: '#333',
        isConnected: true,
        widgetCount: 2
    },
    {
        id: 'google-drive',
        name: 'Google Drive',
        icon: 'GO',
        color: '#4285F4',
        isConnected: true,
        widgetCount: 1
    },
    {
        id: 'weather',
        name: 'Weather',
        icon: 'WE',
        color: '#FF9800',
        isConnected: true,
        widgetCount: 1
    },
    {
        id: 'slack',
        name: 'Slack',
        icon: 'SL',
        color: '#4A154B',
        isConnected: false,
        widgetCount: 0
    },
    {
        id: 'notion',
        name: 'Notion',
        icon: 'NO',
        color: '#000',
        isConnected: false,
        widgetCount: 0
    }
    ];

    export const mockWidgets = [
    {
        id: '1',
        serviceId: 'trello',
        serviceName: 'Trello',
        serviceIcon: 'TR',
        serviceColor: '#0079BF',
        title: 'Project Tasks',
        subtitle: '12 tasks in progress',
        mainContent: '8 cards due this week',
        type: 'trello-tasks'
    },
    {
        id: '2',
        serviceId: 'weather',
        serviceName: 'Weather',
        serviceIcon: 'WE',
        serviceColor: '#FF9800',
        title: 'San Francisco',
        subtitle: 'Partly cloudy',
        mainContent: '72°F',
        type: 'weather-current'
    },
    {
        id: '3',
        serviceId: 'github',
        serviceName: 'GitHub',
        serviceIcon: 'GI',
        serviceColor: '#333',
        title: 'Pull Requests',
        subtitle: 'New widget added',
        mainContent: 'Loading...',
        type: 'github-prs',
        isLoading: true
    }
];