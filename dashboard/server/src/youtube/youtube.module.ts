import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { YoutubeService } from './youtube.service';
import { YoutubeController } from './youtube.controller';
import { YoutubeAuthController } from './youtube-auth.controller';
@Module({
  // Ajout de ConfigModule dans les imports
  imports: [HttpModule, ConfigModule],
  controllers: [YoutubeController, YoutubeAuthController],
  providers: [YoutubeService],
  exports: [YoutubeService],
})
export class YoutubeModule {}
