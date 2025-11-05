// import {
//   ConflictException,
//   Injectable,
//   NotFoundException,
// } from '@nestjs/common';
// import { Provider } from '@prisma/client';
// import * as bcrypt from 'bcrypt';
// import { PrismaService } from '../prisma/prisma.service';
// import { CreateUserDto } from './dto/create_users.dto';
// import { UpdateUserDto } from './dto/update_users.dto';

// @Injectable()
// export class UsersService {
//   constructor(private readonly prisma: PrismaService) {}

//   async findAll() {
//     return await this.prisma.prismaClient.user.findMany({
//       select: {
//         id: true,
//         username: true,
//         email: true,
//         createdAt: true,
//         updatedAt: true,
//       },
//     });
//   }

//   async findOne(id: string) {
//     const user = await this.prisma.prismaClient.user.findUnique({
//       where: { id },
//       select: {
//         id: true,
//         username: true,
//         email: true,
//         createdAt: true,
//         updatedAt: true,
//       },
//     });

//     if (!user) {
//       throw new NotFoundException(`The user with the ID ${id} cannot be found`);
//     }
//     return user;
//   }

//   async create(createUserDto: CreateUserDto) {
//     // Vérifier si l'email existe déjà
//     const existingEmail = await this.prisma.prismaClient.user.findUnique({
//       where: { email: createUserDto.email },
//     });

//     if (existingEmail) {
//       throw new ConflictException('This email is already used');
//     }

//     // Hasher le mot de passe
//     const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

//     return await this.prisma.prismaClient.user.create({
//       data: {
//         username: createUserDto.username,
//         email: createUserDto.email,
//         password: hashedPassword,
//       },
//       select: {
//         id: true,
//         username: true,
//         email: true,
//         createdAt: true,
//         updatedAt: true,
//       },
//     });
//   }

//   async update(id: string, updateUserDto: UpdateUserDto) {
//     await this.findOne(id); // Vérifie si existe

//     const updateData: any = { ...updateUserDto };

//     if (updateUserDto.password) {
//       updateData.password = await bcrypt.hash(updateUserDto.password, 10);
//     }

//     if (updateUserDto.email) {
//       const existingEmail = await this.prisma.prismaClient.user.findUnique({
//         where: { email: updateUserDto.email },
//       });

//       if (existingEmail && existingEmail.id !== id) {
//         throw new ConflictException('This email is already used');
//       }
//     }

//     return await this.prisma.prismaClient.user.update({
//       where: { id },
//       data: updateData,
//       select: {
//         id: true,
//         username: true,
//         email: true,
//         createdAt: true,
//         updatedAt: true,
//       },
//     });
//   }

//   async remove(id: string) {
//     await this.findOne(id); // Vérifie si existe

//     await this.prisma.prismaClient.user.delete({
//       where: { id },
//     });

//     return { message: 'User successfully deleted' };
//   }

//   async findOrCreateOAuthUser(
//     email: string,
//     provider: Provider,
//     providerId: string,
//     username?: string,
//   ) {
//     let user = await this.prisma.prismaClient.user.findFirst({
//       where: {
//         OR: [{ providerId, provider }, { email }],
//       },
//     });

//     if (!user) {
//       user = await this.prisma.prismaClient.user.create({
//         data: {
//           email,
//           // username is required in the Prisma schema, ensure we provide a string
//           username: username ?? email.split('@')[0],
//           provider,
//           providerId,
//           isEmailVerified: true,
//         },
//       });
//     } else if (!user.providerId && user.email === email) {
//       user = await this.prisma.prismaClient.user.update({
//         where: { id: user.id },
//         data: { provider, providerId },
//       });
//     }

//     return user;
//   }

//   // Helpers used by AuthService
//   async createLocalUser(email: string, username: string, password: string) {
//     // Check existing
//     const existing = await this.prisma.prismaClient.user.findUnique({
//       where: { email },
//     });

//     if (existing) {
//       throw new ConflictException('Email already in use');
//     }

//     const hashed = await bcrypt.hash(password, 10);

//     const user = await this.prisma.prismaClient.user.create({
//       data: {
//         email,
//         username,
//         password: hashed,
//         isEmailVerified: false,
//       },
//     });

//     return user;
//   }

//   async validateLocalUser(email: string, password: string) {
//     const user = await this.prisma.prismaClient.user.findUnique({
//       where: { email },
//     });

//     if (!user) return null;

//     const match = await bcrypt.compare(password, user.password || '');
//     if (!match) return null;

//     return user;
//   }

//   async findById(id: string) {
//     return this.prisma.prismaClient.user.findUnique({ where: { id } });
//   }

//   async findByEmail(email: string) {
//     return this.prisma.prismaClient.user.findUnique({ where: { email } });
//   }

//   async setVerificationToken(id: string, token: string, expires: Date) {
//     return this.prisma.prismaClient.user.update({
//       where: { id },
//       data: {
//         emailVerificationToken: token,
//         emailVerificationExpires: expires,
//       },
//     });
//   }

//   async findByVerificationToken(token: string) {
//     return this.prisma.prismaClient.user.findFirst({
//       where: { emailVerificationToken: token },
//     });
//   }

//   async verifyUserByToken(token: string) {
//     const user = await this.findByVerificationToken(token);
//     if (!user) return null;

//     // check expiry
//     if (
//       user.emailVerificationExpires &&
//       user.emailVerificationExpires < new Date()
//     ) {
//       return null;
//     }

//     return this.prisma.prismaClient.user.update({
//       where: { id: user.id },
//       data: {
//         isEmailVerified: true,
//         emailVerificationToken: null,
//         emailVerificationExpires: null,
//       },
//     });
//   }

//   async setPasswordByToken(token: string, password: string) {
//     const user = await this.findByVerificationToken(token);
//     if (!user) return null;

//     const hashed = await bcrypt.hash(password, 10);

//     return this.prisma.prismaClient.user.update({
//       where: { id: user.id },
//       data: {
//         password: hashed,
//         emailVerificationToken: null,
//         emailVerificationExpires: null,
//       },
//     });
//   }
// }
