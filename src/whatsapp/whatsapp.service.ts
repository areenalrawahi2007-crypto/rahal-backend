import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
  WASocket,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs/promises';
import { pino } from 'pino';
import { WhatsappConnectionStatus } from './whatsapp.types';

// يربط بواتساب مباشرة عبر بروتوكول WhatsApp Web (بدون Meta Cloud API الرسمي).
// جلسة الربط تُحفظ خارج مجلد المشروع تمامًا — مهم حتى لا تعتبرها أداة "nest --watch" تغييرًا بالكود
// وتعيد تشغيل الخادم باستمرار (واتساب يكتب لملفات الجلسة بشكل متكرر أثناء العمل العادي).
// على Railway: عيّن WA_SESSION_DIR=/data/wa-session بعد ربط Volume على /data حتى تبقى الجلسة بعد كل نشر جديد.
// محليًا: تُحفظ افتراضيًا بمجلد المستخدم.
@Injectable()
export class WhatsappService implements OnModuleInit {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly authFolder = process.env.WA_SESSION_DIR || path.join(os.homedir(), '.rahal-wa-session');

  private socket: WASocket | null = null;
  private latestQr: string | null = null;
  private status: WhatsappConnectionStatus = 'connecting';
  private isResetting = false;

  async onModuleInit() {
    await this.connect();
  }

  getStatus(): WhatsappConnectionStatus {
    return this.status;
  }

  getLatestQr(): string | null {
    return this.latestQr;
  }

  // الرقم المربوط حاليًا بواتساب (متاح فقط بعد نجاح الاتصال).
  getConnectedNumber(): string | null {
    const jid = this.socket?.user?.id;
    if (!jid) return null;
    return jid.split(':')[0].split('@')[0];
  }

  // يفصل الجهاز الحالي عن واتساب ويمسح بيانات الجلسة المحفوظة، حتى تقدر تربط رقم مختلف من جديد.
  async resetConnection(): Promise<void> {
    this.isResetting = true;
    this.logger.warn('طلب تغيير رقم واتساب — يتم فصل الجهاز الحالي ومسح الجلسة المحفوظة');

    try {
      if (this.socket) {
        await this.socket.logout().catch(() => {});
      }
    } finally {
      this.socket = null;
      this.latestQr = null;
      this.status = 'connecting';
      await fs.rm(this.authFolder, { recursive: true, force: true });
      this.isResetting = false;
      await this.connect();
    }
  }

  async sendMessage(phone: string, text: string): Promise<void> {
    if (this.status !== 'connected' || !this.socket) {
      throw new Error('واتساب غير متصل حاليًا، تأكد من ربط الجهاز أولاً عبر /whatsapp/qr');
    }
    const jid = `${this.normalizePhone(phone)}@s.whatsapp.net`;
    await this.socket.sendMessage(jid, { text });
  }

  private normalizePhone(phone: string): string {
    return phone.replace(/[^\d]/g, '');
  }

  private async connect(): Promise<void> {
    this.status = 'connecting';
    const { state, saveCreds } = await useMultiFileAuthState(this.authFolder);
    // Baileys يشحن رقم إصدار بروتوكول WhatsApp Web ثابت بداخله، وواتساب يرفض الاتصال (كود 405)
    // لو صار قديم. نجلب آخر إصدار مدعوم لحظيًا بدل الاعتماد على الإصدار المدمج بالمكتبة.
    const { version } = await fetchLatestBaileysVersion();

    this.socket = makeWASocket({
      auth: state,
      version,
      logger: pino({ level: 'silent' }) as any,
      printQRInTerminal: false,
    });

    this.socket.ev.on('creds.update', saveCreds);

    this.socket.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.latestQr = qr;
        this.status = 'qr_pending';
        this.logger.log('QR جديد جاهز — افتح /whatsapp/qr للمسح من جهاز الشركة');
      }

      if (connection === 'open') {
        this.status = 'connected';
        this.latestQr = null;
        this.logger.log('تم الاتصال بواتساب بنجاح');
      }

      if (connection === 'close') {
        if (this.isResetting) return; // resetConnection() هو المتحكم بإعادة الاتصال بهذي الحالة

        this.status = 'disconnected';
        const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
        this.logger.warn(`انقطع الاتصال بواتساب (كود: ${statusCode ?? 'غير معروف'})`);

        if (shouldReconnect) {
          this.connect();
        } else {
          this.logger.error('تم تسجيل الخروج من الجهاز — احتاج مسح QR جديد من جديد');
        }
      }
    });
  }
}
