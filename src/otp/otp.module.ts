import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { OtpController } from './otp.controller';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [WhatsappModule, UsersModule, AuthModule],
  controllers: [OtpController],
  providers: [OtpService],
})
export class OtpModule {}
