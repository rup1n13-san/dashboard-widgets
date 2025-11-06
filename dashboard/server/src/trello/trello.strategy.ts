import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TrelloStrategy extends PassportStrategy(Strategy, 'trello') {
  constructor(private config: ConfigService) {
    const clientID = config.get<string>('TRELLO_CLIENT_ID');
    const clientSecret = config.get<string>('TRELLO_CLIENT_SECRET');
    const callbackURL = config.get<string>('TRELLO_CALLBACK_URL');

    if (!clientID || !clientSecret || !callbackURL) {
      throw new Error('Missing Trello configuration');
    }

    super({
      authorizationURL: 'https://trello.com/1/authorize',
      tokenURL: 'https://api.trello.com/1/oauth2/token',
      clientID,
      clientSecret,
      callbackURL,
      scope: 'read,write',
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    return { accessToken, refreshToken, profile };
  }
}
