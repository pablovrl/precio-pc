import { Module } from '@nestjs/common';
import { SoloTodoService } from './solotodo.service.js';

@Module({
  providers: [SoloTodoService],
  exports: [SoloTodoService],
})
export class SoloTodoModule {}
