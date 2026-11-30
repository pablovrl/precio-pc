import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SoloTodoModule } from './solotodo/solotodo.module.js';

@Module({
  imports: [SoloTodoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
