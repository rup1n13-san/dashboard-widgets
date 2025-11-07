import { Controller, Get, Query } from '@nestjs/common';
import { YoutubeService } from './youtube.service';

@Controller('youtube')
export class YoutubeController {
  constructor(private readonly youtubeService: YoutubeService) {}

  // Endpoint: GET /youtube/stats?channelId=...
  @Get('stats')
  async getChannelStats(@Query('channelId') channelId: string) {
    if (!channelId) {
      return { error: 'Channel ID is required' };
    }
    // Délégation de la logique au service
    return this.youtubeService.getChannelStats(channelId);
  }

  // Endpoint: GET /youtube/videos?channelId=...
  @Get('videos')
  async getLatestVideos(@Query('channelId') channelId: string) {
    if (!channelId) {
      return { error: 'Channel ID is required' };
    }
    // Délégation de la logique au service
    return this.youtubeService.getLatestVideos(channelId);
  }
}
