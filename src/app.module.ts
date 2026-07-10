import { Module } from '@nestjs/common';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { OtpModule } from './otp/otp.module';

@Module({
  imports: [WhatsappModule, OtpModule],
})
export class AppModule {}
