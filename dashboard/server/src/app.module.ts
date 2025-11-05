import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ServiceModule } from './service/service.module';
import { TrelloModule } from './trello/trello.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule, ServiceModule,
    TrelloModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
