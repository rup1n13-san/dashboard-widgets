import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'Github') {
  constructor(private config: ConfigService) {
    const clientID = config.get<string>('Github_CLIENT_ID');
    const clientSecret = config.get<string>('Github_CLIENT_SECRET');
    const callbackURL = config.get<string>('Github_CALLBACK_URL');

    if (!clientID || !clientSecret || !callbackURL) {
      throw new Error('Missing Github configuration');
    }

    super({
      authorizationURL: 'https://Github.com/authorize',
      tokenURL: 'https://api.github.com/oauth2/token',
      clientID,
      clientSecret,
      callbackURL,
      scope: 'read',
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    return { accessToken, refreshToken, profile };
  }
}
