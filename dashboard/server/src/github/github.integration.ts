import { Injectable, HttpException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class GithubIntegration {
  private readonly baseUrl = 'https://api.github.com';

  async getUserRepositories(username: string, limit = 5) {
    try {
      const { data } = await axios.get(`${this.baseUrl}/users/${username}/repos?sort=updated&per_page=${limit}`);
      return data.map(repo => ({
        name: repo.name,
        html_url: repo.html_url,
        description: repo.description,
        stargazers_count: repo.stargazers_count,
        language: repo.language,
        updated_at: repo.updated_at,
      }));
    } catch (err) {
      throw new HttpException('Error fetching repositories', 400);
    }
  }

  async getRepoCommits(username: string, repo: string, limit = 5) {
    try {
      const { data } = await axios.get(`${this.baseUrl}/repos/${username}/${repo}/commits?per_page=${limit}`);
      return data.map(commit => ({
        message: commit.commit.message,
        author: commit.commit.author.name,
        date: commit.commit.author.date,
        url: commit.html_url,
      }));
    } catch (err) {
      throw new HttpException('Error fetching commits', 400);
    }
  }

  async getPullRequests(username: string, repo: string, state = 'open', limit = 5) {
    try {
      const { data } = await axios.get(`${this.baseUrl}/repos/${username}/${repo}/pulls?state=${state}&per_page=${limit}`);
      return data.map(pr => ({
        title: pr.title,
        author: pr.user.login,
        url: pr.html_url,
        created_at: pr.created_at,
        state: pr.state,
      }));
    } catch (err) {
    throw new HttpException('Error fetching pull requests', 400);
    }
  }
}