import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { GoogleSearchController } from './google-search.controller';
import { GoogleSearchService } from './google-search.service';

@Module({
  imports: [HttpModule, ConfigModule, PrismaModule],
  controllers: [GoogleSearchController],
  providers: [GoogleSearchService],
  exports: [GoogleSearchService],
})
export class GoogleSearchModule {}
