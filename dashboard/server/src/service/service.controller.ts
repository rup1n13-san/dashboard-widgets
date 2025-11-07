import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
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

  // Get public services
  @Get('public')
  async getPublicServices() {
    return this.serviceService.findPublicServices();
  }

  // Get connected services for current user
  @Get('connected')
  @UseGuards(JwtAuthGuard)
  async getConnectedServices(@CurrentUser() user: any) {
    return this.serviceService.findConnectedServices(user.id);
  } // Get service by ID
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.serviceService.findOne(id);
  }

  @Post(':id/connect')
  @UseGuards(JwtAuthGuard)
  async connectService(@Param('id') id: string, @CurrentUser() user: any) {
    return this.serviceService.getServiceConnectUrl(id, user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.serviceService.remove(id);
  }
}
