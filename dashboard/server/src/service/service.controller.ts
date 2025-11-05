import { Controller, Get, Delete, Param, Body } from '@nestjs/common';
import { ServiceService } from './service.service';


@Controller('services')
export class ServiceController {
    constructor(private readonly serviceService: ServiceService) {}

    // @Post()
    // create(@Body() createServiceDto: CreateServiceDto) {
    //     return this.serviceService.create(createServiceDto);
    // }

    // Recuperer tous les services 
    @Get()
    async getAllServices() {
        return this.serviceService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.serviceService.findOne(id);
    }
    //  recupeerer les services publics
    @Get('public')
    async getPublicServices() {
        return this.serviceService.findPublicServices();
    }

    // @Put(':id')
    // update(@Param('id') id: string, @Body() updateServiceDto: UpdateServiceDto) {
    //     return this.serviceService.update(id, updateServiceDto);
    // }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.serviceService.remove(id);
    }
}