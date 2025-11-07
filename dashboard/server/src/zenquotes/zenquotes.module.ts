import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ZenquotesController } from './zenquotes.controller';
import { ZenquotesService } from './zenquotes.service';

@Module({
  imports: [HttpModule],
  providers: [ZenquotesService],
  controllers: [ZenquotesController],
})
export class ZenquotesModule {}
