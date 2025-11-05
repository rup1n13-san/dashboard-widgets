import { Controller, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard) // Toutes les routes nécessitent d'être connecté
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
}
