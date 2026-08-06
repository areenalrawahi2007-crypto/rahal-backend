import { Module } from '@nestjs/common';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { OtpModule } from './otp/otp.module';
import { AdminModule } from './admin/admin.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { StorageModule } from './storage/storage.module';
import { AiReviewModule } from './ai-review/ai-review.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { ApplicationsModule } from './applications/applications.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    PrismaModule,
    WhatsappModule,
    UsersModule,
    AuthModule,
    OtpModule,
    AdminModule,
    StorageModule,
    AiReviewModule,
    SchedulerModule,
    ApplicationsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
