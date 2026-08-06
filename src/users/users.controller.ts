import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import type { JwtPayload } from '../auth/auth.service';

@Controller('users')
export class UsersController {
  // يرجّع بيانات المستخدم المسجّل حالياً — تستخدمها الواجهة للتأكد الجلسة لسا صالحة
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return user;
  }
}
