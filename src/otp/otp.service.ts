import { Injectable, Logger } from '@nestjs/common';
import { WhatsappService } from '../whatsapp/whatsapp.service';

type OtpRecord = {
  code: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
};

const OTP_TTL_MS = 5 * 60 * 1000; // صلاحية الكود: 5 دقائق
const RESEND_COOLDOWN_MS = 60 * 1000; // ما نسمح بإرسال كود جديد لنفس الرقم إلا بعد دقيقة
const MAX_VERIFY_ATTEMPTS = 5; // بعد 5 محاولات خاطئة، الكود يُلغى ولازم كود جديد

// تخزين مؤقت بالذاكرة — كافٍ لسيرفر واحد (instance).
// لو صار عندك أكثر من سيرفر شغال بنفس الوقت، لازم تنقل هذا التخزين إلى Redis أو Postgres
// (نفس الملاحظة المذكورة بملف الفكرة الأصلي).
@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  private readonly store = new Map<string, OtpRecord>();

  // إحصائيات بسيطة بالذاكرة — تُصفَّر عند إعادة تشغيل الخادم (زي باقي التخزين المؤقت حاليًا).
  private stats = { sent: 0, verified: 0, failed: 0 };

  constructor(private readonly whatsappService: WhatsappService) {}

  getStats() {
    return { ...this.stats, activeCodes: this.store.size };
  }

  async sendOtp(phone: string): Promise<{ cooldownSeconds: number }> {
    const key = this.normalizePhone(phone);
    const existing = this.store.get(key);
    const now = Date.now();

    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const remaining = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      throw new Error(`انتظر ${remaining} ثانية قبل ما تطلب كود جديد`);
    }

    const code = this.generateCode();
    this.store.set(key, {
      code,
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
      attempts: 0,
    });

    await this.whatsappService.sendMessage(
      key,
      `رمز التحقق الخاص بك في رحّال: ${code}\nصالح لمدة 5 دقائق. لا تشاركه مع أي أحد.`,
    );

    this.stats.sent += 1;
    this.logger.log(`تم إرسال كود تحقق للرقم ${key}`);
    return { cooldownSeconds: RESEND_COOLDOWN_MS / 1000 };
  }

  verifyOtp(phone: string, code: string): { success: boolean; reason?: string } {
    const key = this.normalizePhone(phone);
    const record = this.store.get(key);

    if (!record) {
      return { success: false, reason: 'ما فيه كود مُرسل لهذا الرقم، اطلب كود جديد' };
    }

    if (Date.now() > record.expiresAt) {
      this.store.delete(key);
      return { success: false, reason: 'انتهت صلاحية الكود، اطلب كود جديد' };
    }

    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      this.store.delete(key);
      return { success: false, reason: 'محاولات كثيرة خاطئة، اطلب كود جديد' };
    }

    if (record.code !== code) {
      record.attempts += 1;
      this.stats.failed += 1;
      return { success: false, reason: 'الكود غير صحيح' };
    }

    this.store.delete(key); // الكود يُستخدم مرة وحدة بس
    this.stats.verified += 1;
    return { success: true };
  }

  private generateCode(): string {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  private normalizePhone(phone: string): string {
    return phone.replace(/[^\d]/g, '');
  }
}
