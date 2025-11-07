import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { User } from '../auth/decorators/user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateWidgetInstanceDto } from './dto/create-widget-instance.dto';
import { UpdateWidgetInstanceDto } from './dto/update-widget-instance.dto';
import { WidgetsService } from './widgets.service';

@Controller('widgets')
export class WidgetsController {
  constructor(private readonly widgetsService: WidgetsService) {}

  // Widget template endpoints (available widgets)
  @Get('templates')
  async getAllWidgetTemplates() {
    return await this.widgetsService.findAll();
  }

  @Get('templates/service/:serviceId')
  async getWidgetsByService(@Param('serviceId') serviceId: string) {
    return await this.widgetsService.findByService(serviceId);
  }

  // Widget instances endpoints (user's active widgets)
  @UseGuards(JwtAuthGuard)
  @Get('instances')
  async getUserWidgetInstances(@User('id') userId: string) {
    return await this.widgetsService.getUserWidgetInstances(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('instances')
  async createWidgetInstance(
    @User('id') userId: string,
    @Body() dto: CreateWidgetInstanceDto,
  ) {
    return await this.widgetsService.createWidgetInstance(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Put('instances/:id')
  async updateWidgetInstance(
    @User('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWidgetInstanceDto,
  ) {
    return await this.widgetsService.updateWidgetInstance(id, userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('instances/:id')
  async deleteWidgetInstance(
    @User('id') userId: string,
    @Param('id') id: string,
  ) {
    await this.widgetsService.deleteWidgetInstance(id, userId);
    return { message: 'Widget instance deleted successfully' };
  }

  // Widget statistics
  @UseGuards(JwtAuthGuard)
  @Get('stats/by-service')
  async getWidgetCountsByService(@User('id') userId: string) {
    return await this.widgetsService.getWidgetCountsByService(userId);
  }
}
