import { Module } from '@nestjs/common';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { OtpModule } from './otp/otp.module';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';

@Module({
  imports: [WhatsappModule, OtpModule, AdminModule],
  controllers: [AppController],
})
export class AppModule {}
