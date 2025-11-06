import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '',
      scope: ['email', 'profile'],
    });
  }

  validate(accessToken: string, refreshToken: string, profile: any) {
    const email = profile?.emails?.[0]?.value as string | undefined;
    const username =
      (profile && (profile.displayName || profile.username)) ||
      (email ? email.split('@')[0] : undefined);

    return {
      provider: 'GOOGLE',
      providerId: profile?.id,
      email,
      username,
    };
  }
}
