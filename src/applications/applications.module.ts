import { Module } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { ApplicationsController } from './applications.controller';
import { AdminApplicationsController } from './admin-applications.controller';
import { StorageModule } from '../storage/storage.module';
import { AiReviewModule } from '../ai-review/ai-review.module';

@Module({
  imports: [StorageModule, AiReviewModule],
  controllers: [ApplicationsController, AdminApplicationsController],
  providers: [ApplicationsService],
})
export class ApplicationsModule {}
