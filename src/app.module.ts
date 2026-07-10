import { Module } from '@nestjs/common';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { OtpModule } from './otp/otp.module';
import { AppController } from './app.controller';

@Module({
  imports: [WhatsappModule, OtpModule],
  controllers: [AppController],
})
export class AppModule {}
