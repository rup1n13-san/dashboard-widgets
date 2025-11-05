import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-microsoft';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(Strategy, 'microsoft') {
  constructor() {
    super({
      clientID: process.env.MICROSOFT_CLIENT_ID || '',
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
      callbackURL: process.env.MICROSOFT_CALLBACK_URL || '',
      scope: ['user.read'],
    });
  }
  validate(accessToken: string, refreshToken: string, profile: any) {
    const email =
      profile?.emails?.[0]?.value ||
      profile?._json?.mail ||
      profile?._json?.userPrincipalName;
    const username = profile?.displayName || (email && email.split('@')[0]);

    return {
      provider: 'microsoft',
      providerId: profile?.id,
      email,
      username,
    };
  }
}
