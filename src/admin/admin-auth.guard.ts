import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

// يحمي أي نقطة إدارية — يتطلب هيدر x-admin-key (أو ?key= بالرابط لصفحات تُفتح مباشرة بالمتصفح)
// يطابق كلمة السر بمتغيّر البيئة ADMIN_PASSWORD.
@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const key = request.headers['x-admin-key'] || request.query?.key;
    const expected = process.env.ADMIN_PASSWORD;

    if (!expected) {
      throw new UnauthorizedException('لوحة الإدارة غير مفعّلة — ما فيه ADMIN_PASSWORD بإعدادات الخادم');
    }
    if (key !== expected) {
      throw new UnauthorizedException('كلمة المرور غير صحيحة');
    }
    return true;
  }
}
