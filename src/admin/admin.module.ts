import { Module } from '@nestjs/common';
import { DataStoreService } from './data-store.service';
import { DataController } from './data.controller';
import { AdminController } from './admin.controller';

@Module({
  controllers: [DataController, AdminController],
  providers: [DataStoreService],
  exports: [DataStoreService],
})
export class AdminModule {}
