import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService    } from 'src/prisma/prisma.service';
// import { CreateServiceDto } from './dtos/create.service.dto';
// import { UpdateServiceDto } from './dtos/update.service.dto';

@Injectable()
export class ServiceService {
    constructor(private readonly prisma: PrismaService) {}

    // async create(createServiceDto: CreateServiceDto) {
    //     return this.prisma.prismaClient.service.create({
    //     data: createServiceDto,
    //     });
    // }

    async findAll() {
        return this.prisma.prismaClient.service.findMany({
        include: {
            widgets: true,
            serviceConnection: true,
        },
        });
    }

    async findOne(id: string) {
        const service = await this.prisma.prismaClient.service.findUnique({
        where: { id },
        include: {
            widgets: true,
            serviceConnection: true,
        },
        });
        if (!service) throw new NotFoundException('Service not found');
        return service;
    }

    // async update(id: string, updateServiceDto: UpdateServiceDto) {
    //     const service = await this.prisma.prismaClient.service.update({
    //     where: { id },
    //     data: updateServiceDto,
    //     });
    //     return service;
    // }

    async remove(id: string) {
        await this.prisma.prismaClient.service.delete({
        where: { id },
        });
        return { message: 'Service deleted successfull' };
    }
}