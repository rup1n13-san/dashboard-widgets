import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

// Fonction pour extraire le JWT depuis les cookies
const jwtCookieExtractor = (req: Request): string | null => {
  let token = null;

  if (req && req.cookies) {
    // Remplacez 'access_token' par le nom de votre cookie si différent
    token = req.cookies['access_token'];
  }

  return token;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      // Extraire le JWT depuis le cookie OU le header Authorization (pour Postman)
      jwtFromRequest: ExtractJwt.fromExtractors([
        jwtCookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'secret_secure_key',
    });
  }

  async validate(payload: any) {
    // Retourner directement le payload du JWT
    // Cela garantit que nous avons toujours accès à sub dans les controllers
    return {
      sub: payload.sub,
      id: payload.sub,
      email: payload.email,
      username: payload.username,
      isEmailVerified: payload.isEmailVerified,
    };
  }
}
