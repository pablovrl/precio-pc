import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { QuotesModule } from './quotes/quotes.module.js';

@Module({
  imports: [QuotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
