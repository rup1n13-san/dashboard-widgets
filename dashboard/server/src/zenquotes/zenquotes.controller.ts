import { Controller, Get } from '@nestjs/common';
import { ZenquotesService } from './zenquotes.service';

@Controller('zenquotes')
export class ZenquotesController {
  constructor(private readonly zenquotesService: ZenquotesService) {}

  @Get('random')
  async getRandomQuote() {
    return await this.zenquotesService.getRandomQuote();
  }
}
