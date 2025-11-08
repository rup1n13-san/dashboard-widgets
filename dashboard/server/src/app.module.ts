import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { GoogleSearchModule } from './google-search/google-search.module';
import { PrismaModule } from './prisma/prisma.module';
import { ServiceModule } from './service/service.module';
import { TrelloModule } from './trello/trello.module';
import { AboutModule } from './about/about.module';
import { UsersModule } from './users/users.module';
import { WidgetsModule } from './widgets/widgets.module';
import { ZenquotesModule } from './zenquotes/zenquotes.module';
import { GithubModule } from './github/github.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    ServiceModule,
    TrelloModule,
    AboutModule,
    WidgetsModule,
    GoogleSearchModule,
    ZenquotesModule,
    GithubModule,
    WeatherModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {
  // configure(consumer: MiddlewareConsumer) {
  // consumer.apply(AuthMiddleware).forRoutes('*');
  // }
}
