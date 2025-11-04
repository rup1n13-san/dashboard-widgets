/* eslint-disable */

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ConfigService } from '@nestjs/config';
import { GithubController } from './github/github.controller';
import { GithubService } from './github/github.service';
import { GithubModule } from './github/github.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    
    MongooseModule.forRootAsync({
      useFactory: async (configService: ConfigService) => ({
        uri: `${configService.get<string>('DB_URI')}`,
      }),
      inject: [ConfigService],
    }),
    
    GithubModule,
  ],  
  controllers: [AppController, GithubController],
  providers: [AppService, GithubService],
})
export class AppModule {}
