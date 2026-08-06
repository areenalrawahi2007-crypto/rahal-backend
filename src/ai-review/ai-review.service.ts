import { Injectable, Logger } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';

export type LicenseExtraction = {
  licenseNumber: string | null;
  holderName: string | null;
  licenseType: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  issuingAuthority: string | null;
  documentAppearsAuthentic: boolean;
  anomalyFlags: string[];
  summaryForReviewer: string;
};

const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    licenseNumber: { type: ['string', 'null'] },
    holderName: { type: ['string', 'null'] },
    licenseType: { type: ['string', 'null'] },
    issueDate: { type: ['string', 'null'], description: 'YYYY-MM-DD إن أمكن' },
    expiryDate: { type: ['string', 'null'], description: 'YYYY-MM-DD إن أمكن' },
    issuingAuthority: { type: ['string', 'null'] },
    documentAppearsAuthentic: {
      type: 'boolean',
      description: 'انطباع عام فقط بناءً على شكل المستند — مو تأكيد قانوني لصحته',
    },
    anomalyFlags: { type: 'array', items: { type: 'string' } },
    summaryForReviewer: { type: 'string' },
  },
  required: [
    'licenseNumber', 'holderName', 'licenseType', 'issueDate', 'expiryDate',
    'issuingAuthority', 'documentAppearsAuthentic', 'anomalyFlags', 'summaryForReviewer',
  ],
  additionalProperties: false,
};

// فحص مستندات التراخيص بالذكاء الاصطناعي — استخراج بيانات + ملاحظات شبهة فقط.
// هذا ما "يُثبت" صحة الترخيص قانونياً (ما فيه API حكومي عماني عام للتحقق) — القرار النهائي دايماً بشري
// (زر قبول/رفض بلوحة الإدارة)، هذا فقط يسرّع مراجعتك ويلفت نظرك للمشاكل الواضحة.
@Injectable()
export class AiReviewService {
  private readonly logger = new Logger(AiReviewService.name);
  private readonly client: Anthropic | null;
  private readonly model: string;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    this.model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5';
    this.client = apiKey ? new Anthropic({ apiKey }) : null;
    if (!this.client) {
      this.logger.warn('ANTHROPIC_API_KEY غير معرّف — فحص التراخيص بالذكاء الاصطناعي معطّل مؤقتاً');
    }
  }

  get configured(): boolean {
    return this.client !== null;
  }

  async extractLicense(
    fileBuffer: Buffer,
    mimeType: string,
    applicantName: string,
  ): Promise<{ extraction: LicenseExtraction | null; error: string | null }> {
    if (!this.client) {
      return { extraction: null, error: 'الذكاء الاصطناعي غير مُفعّل بالخادم (مفتاح API ناقص)' };
    }

    const isPdf = mimeType === 'application/pdf';
    const base64 = fileBuffer.toString('base64');

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: isPdf ? 'document' : 'image',
                source: { type: 'base64', media_type: mimeType as never, data: base64 },
              } as never,
              {
                type: 'text',
                text: [
                  `اسم مقدّم الطلب المُدخل بالنموذج: "${applicantName}".`,
                  'هذا مستند ترخيص نشاط (غوص، إرشاد جبلي، جولات سياحية، أو ما شابه) مرفوع لمنصة رحّال العُمانية.',
                  'استخرج البيانات المطلوبة بدقة. لو أي حقل غير موجود أو غير واضح بالمستند، رجّعه null بدل ما تخمّن.',
                  'documentAppearsAuthentic: انطباعك العام بس (هل يبدو مستند رسمي حقيقي أم لا) — مو تأكيد قانوني.',
                  'anomalyFlags: أي ملاحظة تستحق انتباه المراجع البشري — مثال: "تاريخ الانتهاء بالماضي"، "الاسم على الترخيص يختلف عن اسم مقدّم الطلب"، "جزء من النص غير واضح".',
                ].join(' '),
              },
            ],
          },
        ],
        output_config: { format: { type: 'json_schema', schema: EXTRACTION_SCHEMA } },
      } as never);

      const block = (response as never as { content: { type: string; text?: string }[] }).content.find(
        c => c.type === 'text' || c.type === 'output_json',
      ) as { text?: string; input?: unknown } | undefined;

      const raw = block?.text ? JSON.parse(block.text) : (block as { input?: unknown })?.input;
      if (!raw) return { extraction: null, error: 'ما رجع الذكاء الاصطناعي بيانات مفهومة' };
      return { extraction: raw as LicenseExtraction, error: null };
    } catch (err) {
      const message = (err as Error).message || 'خطأ غير معروف';
      this.logger.error(`فشل فحص الترخيص: ${message}`);
      return { extraction: null, error: message };
    }
  }
}
