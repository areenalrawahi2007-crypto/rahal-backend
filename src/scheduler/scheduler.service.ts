import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

const WARNING_WINDOW_DAYS = 30;

// فحص يومي لتراخيص شركاء الأنشطة المرخّصة: تنبيه قبل الانتهاء بشهر + تعليق تلقائي عند الانتهاء فعلياً.
// التعليق التلقائي يغيّر licenseStatus بس (مو verified) — عشان لو تجدّد الشريك ترخيصه ترجعينه بضغطة وحدة
// بلوحة الإدارة بدل ما يفقد سجله وموافقته السابقة بالكامل.
@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async checkLicenseExpiry() {
    const now = new Date();
    const warningThreshold = new Date(now.getTime() + WARNING_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const expired = await this.prisma.supplier.findMany({
      where: { kind: 'LICENSED_ACTIVITY', licenseStatus: 'APPROVED', licenseExpiry: { lt: now } },
    });
    for (const supplier of expired) {
      await this.prisma.supplier.update({
        where: { id: supplier.id },
        data: { licenseStatus: 'SUSPENDED' },
      });
      this.logger.warn(`تم تعليق الشريك "${supplier.name}" (${supplier.id}) تلقائياً — ترخيصه انتهى بتاريخ ${supplier.licenseExpiry?.toISOString().slice(0, 10)}`);
    }

    const expiringSoon = await this.prisma.supplier.findMany({
      where: {
        kind: 'LICENSED_ACTIVITY',
        licenseStatus: 'APPROVED',
        licenseExpiry: { gte: now, lte: warningThreshold },
      },
    });
    for (const supplier of expiringSoon) {
      this.logger.warn(`تنبيه: ترخيص الشريك "${supplier.name}" (${supplier.id}) ينتهي بتاريخ ${supplier.licenseExpiry?.toISOString().slice(0, 10)} — يحتاج تجديد قريباً`);
    }

    if (expired.length || expiringSoon.length) {
      this.logger.log(`فحص تراخيص: ${expired.length} تم تعليقهم، ${expiringSoon.length} ينتهي ترخيصهم خلال ${WARNING_WINDOW_DAYS} يوم`);
    }
  }
}
