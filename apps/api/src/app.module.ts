import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { QuotesModule } from './quotes/quotes.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), QuotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
