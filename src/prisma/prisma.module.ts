import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// @Global عشان أي وحدة جديدة (Applications, AiReview, ...) تقدر تحقن PrismaService
// بدون ما تستورد PrismaModule بكل واحدة منها.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
