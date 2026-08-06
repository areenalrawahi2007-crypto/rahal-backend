import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { AiReviewService } from '../ai-review/ai-review.service';
import { CreateSupplierApplicationDto } from './dto/create-supplier-application.dto';
import { CreatePartnerApplicationDto } from './dto/create-partner-application.dto';

const SUPPLIER_AGREEMENT_VERSION = 'supplier-v1';
const PARTNER_AGREEMENT_VERSION = 'partner-v1';
const DEFAULT_STARTING_RATING = 4.5; // نقطة انطلاق محايدة لمورد/شريك جديد بدون تقييمات حقيقية بعد
const ACTIVITY_CATEGORY_ID = 'activities';
const EXPIRY_WARNING_WINDOW_DAYS = 30;
const ALLOWED_LICENSE_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

// كل منطق طلبات الانضمام (موردين + شركاء أنشطة مرخّصة): إنشاء، فحص الذكاء الاصطناعي للتراخيص،
// ومراجعة الإدارة (قبول يحوّل الطلب لمورد حقيقي يظهر بالموقع، رفض يوثّق السبب).
@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly aiReview: AiReviewService,
  ) {}

  // ---- إنشاء الطلبات (العميل) ----

  async createSupplierApplication(userId: string, dto: CreateSupplierApplicationDto, ip: string | null) {
    return this.prisma.supplierApplication.create({
      data: {
        userId,
        shopName: dto.shopName,
        contactName: dto.contactName,
        phone: dto.phone,
        categoryId: dto.categoryId,
        city: dto.city,
        notes: dto.notes || null,
        agreement: {
          create: { agreementVersion: SUPPLIER_AGREEMENT_VERSION, ipAddress: ip },
        },
      },
      include: { agreement: true },
    });
  }

  async createPartnerApplication(
    userId: string,
    dto: CreatePartnerApplicationDto,
    ip: string | null,
    file: { buffer: Buffer; mimetype: string; originalname: string; size: number } | undefined,
  ) {
    if (dto.agreementAccepted !== 'true') {
      throw new BadRequestException('لازم توافق على اتفاقية الشراكة أولاً');
    }
    if (!file) {
      throw new BadRequestException('رفع مستند الترخيص إجباري لطلب الانضمام كشريك نشاط مرخّص');
    }
    if (!ALLOWED_LICENSE_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('صيغة الملف غير مدعومة — ارفعي صورة (JPG/PNG/WebP) أو PDF');
    }

    const storageKey = await this.storage.uploadBuffer(file.buffer, file.mimetype, file.originalname);

    const application = await this.prisma.partnerApplication.create({
      data: {
        userId,
        businessName: dto.businessName,
        contactName: dto.contactName,
        phone: dto.phone,
        activityCategory: dto.activityCategory,
        licenseNumberInput: dto.licenseNumberInput || null,
        licenseExpiryInput: dto.licenseExpiryInput ? new Date(dto.licenseExpiryInput) : null,
        notes: dto.notes || null,
        documents: {
          create: {
            storageKey,
            originalFilename: file.originalname,
            mimeType: file.mimetype,
            sizeBytes: file.size,
          },
        },
        agreement: {
          create: { agreementVersion: PARTNER_AGREEMENT_VERSION, ipAddress: ip },
        },
      },
      include: { documents: true, agreement: true },
    });

    // فحص الذكاء الاصطناعي استرشادي فقط — لو فشل أو الخدمة غير مفعّلة، الطلب يبقى موجود بانتظار مراجعة بشرية عادية
    const { extraction, error } = await this.aiReview.extractLicense(file.buffer, file.mimetype, dto.contactName);
    return this.prisma.partnerApplication.update({
      where: { id: application.id },
      data: extraction
        ? {
            aiExtraction: extraction as never,
            aiFlags: extraction.anomalyFlags,
            aiSummary: extraction.summaryForReviewer,
            aiConfidence: extraction.documentAppearsAuthentic ? 0.8 : 0.3,
            aiProcessedAt: new Date(),
          }
        : { aiError: error, aiProcessedAt: new Date() },
      include: { documents: true, agreement: true },
    });
  }

  async listMyApplications(userId: string) {
    const [supplierApps, partnerApps] = await Promise.all([
      this.prisma.supplierApplication.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.partnerApplication.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { documents: { select: { id: true, originalFilename: true, uploadedAt: true } } },
      }),
    ]);
    return { supplierApplications: supplierApps, partnerApplications: partnerApps };
  }

  // ---- مراجعة الإدارة ----

  async listApplicationsForAdmin(status?: 'PENDING' | 'APPROVED' | 'REJECTED') {
    const where = status ? { status } : {};
    const [supplierApps, partnerApps] = await Promise.all([
      this.prisma.supplierApplication.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { phone: true } } },
      }),
      this.prisma.partnerApplication.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { phone: true } },
          documents: { select: { id: true, originalFilename: true, mimeType: true, uploadedAt: true } },
        },
      }),
    ]);
    return { supplierApplications: supplierApps, partnerApplications: partnerApps };
  }

  async getPartnerDocumentUrl(documentId: string): Promise<string> {
    const doc = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) throw new NotFoundException('المستند غير موجود');
    return this.storage.getSignedDownloadUrl(doc.storageKey);
  }

  async approveSupplierApplication(id: string, reviewNote: string | null) {
    const app = await this.prisma.supplierApplication.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('الطلب غير موجود');
    if (app.status !== 'PENDING') throw new BadRequestException('تمت مراجعة هذا الطلب مسبقاً');

    const supplier = await this.prisma.supplier.create({
      data: {
        id: randomId('s'),
        name: app.shopName,
        categoryId: app.categoryId,
        initials: deriveInitials(app.shopName),
        rating: DEFAULT_STARTING_RATING,
        city: app.notes?.match(/^مدينة:\s*(.+)$/)?.[1] ?? 'عُمان',
        tags: [],
        kind: 'GOODS',
        verified: true,
        userId: app.userId,
      },
    });

    await this.prisma.supplierApplication.update({
      where: { id },
      data: { status: 'APPROVED', reviewedAt: new Date(), reviewNote, promotedSupplierId: supplier.id },
    });
    return supplier;
  }

  async rejectSupplierApplication(id: string, reviewNote: string | null) {
    const app = await this.prisma.supplierApplication.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('الطلب غير موجود');
    if (app.status !== 'PENDING') throw new BadRequestException('تمت مراجعة هذا الطلب مسبقاً');
    return this.prisma.supplierApplication.update({
      where: { id },
      data: { status: 'REJECTED', reviewedAt: new Date(), reviewNote },
    });
  }

  async approvePartnerApplication(id: string, reviewNote: string | null) {
    const app = await this.prisma.partnerApplication.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('الطلب غير موجود');
    if (app.status !== 'PENDING') throw new BadRequestException('تمت مراجعة هذا الطلب مسبقاً');

    await this.ensureActivityCategory();

    const supplier = await this.prisma.supplier.create({
      data: {
        id: randomId('s'),
        name: app.businessName,
        categoryId: ACTIVITY_CATEGORY_ID,
        initials: deriveInitials(app.businessName),
        rating: DEFAULT_STARTING_RATING,
        city: 'عُمان',
        tags: [app.activityCategory],
        kind: 'LICENSED_ACTIVITY',
        verified: true,
        licenseNumber: app.licenseNumberInput,
        licenseExpiry: app.licenseExpiryInput,
        licenseStatus: 'APPROVED',
        userId: app.userId,
      },
    });

    await this.prisma.partnerApplication.update({
      where: { id },
      data: { status: 'APPROVED', reviewedAt: new Date(), reviewNote, promotedSupplierId: supplier.id },
    });
    return supplier;
  }

  async rejectPartnerApplication(id: string, reviewNote: string | null) {
    const app = await this.prisma.partnerApplication.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('الطلب غير موجود');
    if (app.status !== 'PENDING') throw new BadRequestException('تمت مراجعة هذا الطلب مسبقاً');
    return this.prisma.partnerApplication.update({
      where: { id },
      data: { status: 'REJECTED', reviewedAt: new Date(), reviewNote },
    });
  }

  // شركاء تُنتهي تراخيصهم قريباً أو مُعلّقون فعلياً — تغذّي تنبيهات لوحة الإدارة (بجانب فحص SchedulerService اليومي)
  async getLicenseAlerts() {
    const now = new Date();
    const warningThreshold = new Date(now.getTime() + EXPIRY_WARNING_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const [expiringSoon, suspended] = await Promise.all([
      this.prisma.supplier.findMany({
        where: { kind: 'LICENSED_ACTIVITY', licenseStatus: 'APPROVED', licenseExpiry: { gte: now, lte: warningThreshold } },
        orderBy: { licenseExpiry: 'asc' },
      }),
      this.prisma.supplier.findMany({
        where: { kind: 'LICENSED_ACTIVITY', licenseStatus: 'SUSPENDED' },
        orderBy: { licenseExpiry: 'asc' },
      }),
    ]);
    return { expiringSoon, suspended };
  }

  private async ensureActivityCategory() {
    await this.prisma.category.upsert({
      where: { id: ACTIVITY_CATEGORY_ID },
      update: {},
      create: {
        id: ACTIVITY_CATEGORY_ID,
        page: 'activities',
        name: 'الأنشطة والمغامرات المرخّصة',
        desc: 'غوص، إرشاد جبلي، جولات — رحّال وسيط فقط، الحجز والدفع مباشرة مع صاحب النشاط',
        icon: '🧭',
      },
    });
  }
}

function randomId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function deriveInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).slice(0, 2);
  return name.trim().slice(0, 2) || '؟؟';
}
