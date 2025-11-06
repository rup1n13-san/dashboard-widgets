# GitHub Service Implementation Guide

This guide explains how to implement a GitHub service with a repository list widget in our dashboard application.

## Table of Contents

1. [Backend Implementation](#backend-implementation)
2. [Frontend Implementation](#frontend-implementation)
3. [Widget Implementation](#widget-implementation)
4. [OAuth Integration](#oauth-integration)

## Backend Implementation

### 1. Update Prisma Schema

First, ensure the Service and ServiceConnection models in `prisma/schema.prisma` are properly set up for GitHub:

```prisma
model ServiceConnection {
  id           String    @id @default(auto()) @map("_id") @db.ObjectId
  userId       String    @db.ObjectId
  serviceId    String    @db.ObjectId
  accessToken  String?
  refreshToken String?
  scopes       String?   // GitHub OAuth scopes
  expiresAt    DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  service Service @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### 2. Create GitHub DTOs

In `src/github/dtos/`:

```typescript
// github-auth.dto.ts
export class GithubAuthDto {
  code: string;
}

// github-repos.dto.ts
export class GithubReposQueryDto {
  page?: number;
  perPage?: number;
  sort?: 'created' | 'updated' | 'pushed' | 'full_name';
  direction?: 'asc' | 'desc';
}
```

### 3. Create GitHub Service

In `src/github/github.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GithubService {
  private readonly githubApiUrl = 'https://api.github.com';

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async exchangeCodeForToken(code: string): Promise<any> {
    const response = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: this.config.get('GITHUB_CLIENT_ID'),
        client_secret: this.config.get('GITHUB_CLIENT_SECRET'),
        code,
      },
      {
        headers: {
          Accept: 'application/json',
        },
      },
    );

    return response.data;
  }

  async getUserRepositories(userId: string, query: GithubReposQueryDto) {
    const connection = await this.prisma.serviceConnection.findFirst({
      where: {
        userId,
        service: {
          name: 'github',
        },
      },
    });

    if (!connection?.accessToken) {
      throw new UnauthorizedException('GitHub connection not found');
    }

    const response = await axios.get(`${this.githubApiUrl}/user/repos`, {
      headers: {
        Authorization: `Bearer ${connection.accessToken}`,
      },
      params: {
        page: query.page || 1,
        per_page: query.perPage || 30,
        sort: query.sort || 'updated',
        direction: query.direction || 'desc',
      },
    });

    return response.data;
  }
}
```

### 4. Create GitHub Controller

In `src/github/github.controller.ts`:

```typescript
import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GithubService } from './github.service';
import { GithubAuthDto } from './dtos/github-auth.dto';
import { GithubReposQueryDto } from './dtos/github-repos.dto';

@Controller('github')
@UseGuards(JwtAuthGuard)
export class GithubController {
  constructor(private readonly githubService: GithubService) {}

  @Post('auth')
  async authenticate(@Body() authDto: GithubAuthDto, @CurrentUser() user: any) {
    return this.githubService.exchangeCodeForToken(authDto.code);
  }

  @Get('repos')
  async getRepositories(
    @CurrentUser() user: any,
    @Query() query: GithubReposQueryDto,
  ) {
    return this.githubService.getUserRepositories(user.id, query);
  }
}
```

## Frontend Implementation

### 1. Create GitHub API Client

In `src/api/githubApi.js`:

```javascript
import axiosClient from './axiosClient';

export const githubApi = {
  authenticate: (code) => axiosClient.post('/github/auth', { code }),
  getRepositories: (params) => axiosClient.get('/github/repos', { params }),
};
```

### 2. Create GitHub OAuth Button Component

In `src/components/services/GitHubConnectButton.jsx`:

```jsx
import React from 'react';
import { FaGithub } from 'react-icons/fa';

export function GitHubConnectButton() {
  const handleConnect = () => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/github/callback`;
    const scope = 'repo read:user';

    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;
  };

  return (
    <button
      onClick={handleConnect}
      className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
    >
      <FaGithub className="text-xl" />
      Connect GitHub
    </button>
  );
}
```

### 3. Create GitHub Repositories Widget

In `src/components/widgets/GitHubReposWidget.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import { githubApi } from '../../api/githubApi';

export function GitHubReposWidget({ widget, onRemove }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRepositories();
  }, []);

  const loadRepositories = async () => {
    try {
      setLoading(true);
      const { data } = await githubApi.getRepositories({
        sort: 'updated',
        per_page: 5,
      });
      setRepos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading repositories...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Recent Repositories</h3>
        <button onClick={onRemove} className="text-gray-500 hover:text-red-500">
          Remove
        </button>
      </div>

      <div className="space-y-3">
        {repos.map((repo) => (
          <div key={repo.id} className="p-3 border rounded-md hover:bg-gray-50">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline"
            >
              {repo.name}
            </a>
            <p className="text-sm text-gray-600">{repo.description}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>{repo.language}</span>
              <span>⭐ {repo.stargazers_count}</span>
              <span>🔄 {repo.forks_count}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## OAuth Integration

### 1. Update Environment Variables

Add to `.env` files:

```env
# Server
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Client
VITE_GITHUB_CLIENT_ID=your_github_client_id
```

### 2. Create GitHub OAuth Callback Component

In `src/pages/auth/GitHubCallback.jsx`:

```jsx
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { githubApi } from '../../api/githubApi';
import toast from 'react-hot-toast';

export function GitHubCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const code = searchParams.get('code');
    if (code) {
      handleGitHubCallback(code);
    }
  }, [searchParams]);

  const handleGitHubCallback = async (code) => {
    try {
      await githubApi.authenticate(code);
      toast.success('GitHub connected successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to connect GitHub');
      navigate('/');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">Connecting to GitHub...</h2>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
      </div>
    </div>
  );
}
```

### 3. Update App.jsx Routes

Add the GitHub callback route:

```jsx
<Route path="/auth/github/callback" element={<GitHubCallback />} />
```

## Widget Registration

### 1. Add Widget to Service Seed

In `prisma/service.seed.ts`, add GitHub widget definition:

```typescript
{
  name: 'github-repos',
  displayName: 'GitHub Repositories',
  description: 'Display your recent GitHub repositories',
  serviceId: githubServiceId,
  configSchema: {
    properties: {
      sort: {
        type: 'string',
        enum: ['created', 'updated', 'pushed', 'full_name'],
        default: 'updated'
      },
      perPage: {
        type: 'number',
        minimum: 1,
        maximum: 100,
        default: 5
      }
    }
  },
  refreshRate: 300 // 5 minutes
}
```

## Usage Instructions

1. Register your application on GitHub:
   - Go to GitHub Settings > Developer settings > OAuth Apps
   - Create a new OAuth application
   - Set the callback URL to `http://localhost:5173/auth/github/callback`
   - Copy Client ID and Client Secret

2. Add environment variables to both server and client

3. Add the widget to your dashboard:

   ```jsx
   const widget = {
     id: 'github-repos-1',
     service: 'GitHub',
     title: 'My Repositories',
     config: {
       sort: 'updated',
       perPage: 5,
     },
   };
   ```

4. Test the integration:
   - Click "Connect GitHub" button
   - Authorize the application
   - Widget should display your repositories

## Error Handling

The implementation includes error handling for:

- OAuth authentication failures
- API rate limiting
- Network errors
- Missing or invalid tokens

Remember to handle token refresh and storage securely!
