// سكربت نقل لمرة واحدة: يشيل بيانات store.json الحالية لقاعدة بيانات Postgres عبر Prisma.
// ما يُشغَّل تلقائياً — يُنفَّذ يدوياً مرة وحدة وقت الانتقال (npm run migrate:json).
// آمن للتشغيل أكثر من مرة (upsert) لو احتجنا نعيده بعد تعديل بالبيانات المصدر.

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

const prisma = new PrismaClient();

type JsonStore = {
  categories: { id: string; page: string; name: string; desc: string; icon: string }[];
  categorySvg: Record<string, string>;
  products: {
    id: string; category: string; name: string; desc: string; price: number;
    unit: string; emoji: string; tags: string[]; supplier?: string; qcDate?: string;
  }[];
  suppliers: { id: string; name: string; category: string; initials: string; rating: number; city: string; tags: string[] }[];
  trips: {
    id: string; name: string; days: number; emoji: string; desc: string;
    items: { id: string; qty: number }[]; rating?: number; reviewCount?: number; reviews?: string[];
  }[];
};

function resolveStorePath(): string {
  const dataDir = process.env.WA_SESSION_DIR
    ? path.dirname(process.env.WA_SESSION_DIR)
    : path.join(os.homedir(), '.rahal-data');
  return path.join(dataDir, 'store.json');
}

async function main() {
  const filePath = resolveStorePath();
  console.log('قراءة البيانات من:', filePath);
  const raw = await fs.readFile(filePath, 'utf-8');
  const data: JsonStore = JSON.parse(raw);

  console.log('عدد السجلات بالمصدر — فئات:', data.categories.length, '| منتجات:', data.products.length,
    '| موردين:', data.suppliers.length, '| حقائب:', data.trips.length);

  // بيانات الملف القديم (JSON بدون قيود مرجعية) ممكن فيها إشارات يتيمة تراكمت بمرور الوقت
  // (مثلاً منتج يشاور على مورد أو فئة اتحذفت قديماً) — نتجاهل الإشارة الخربانة بدل ما نوقف النقل كله.
  const categoryIds = new Set(data.categories.map(c => c.id));
  const supplierIds = new Set(data.suppliers.map(s => s.id));
  const productIds = new Set(data.products.map(p => p.id));

  for (const c of data.categories) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: { page: c.page, name: c.name, desc: c.desc, icon: c.icon, svg: data.categorySvg?.[c.id] ?? null },
      create: { id: c.id, page: c.page, name: c.name, desc: c.desc, icon: c.icon, svg: data.categorySvg?.[c.id] ?? null },
    });
  }
  console.log('✓ الفئات');

  let skippedSupplierCategories = 0;
  for (const s of data.suppliers) {
    const categoryId = categoryIds.has(s.category) ? s.category : null;
    if (!categoryId) {
      skippedSupplierCategories++;
      console.warn(`⚠ مورد "${s.name}" (${s.id}) يشاور على فئة غير موجودة "${s.category}" — تُركت بدون فئة`);
    }
    await prisma.supplier.upsert({
      where: { id: s.id },
      update: { name: s.name, categoryId: categoryId ?? s.category, initials: s.initials, rating: s.rating, city: s.city, tags: s.tags },
      create: {
        id: s.id, name: s.name, categoryId: categoryId ?? s.category, initials: s.initials,
        rating: s.rating, city: s.city, tags: s.tags,
        kind: 'GOODS',
        // الموردون الموجودون حالياً أُضيفوا يدوياً من لوحة الإدارة قبل ما يصير فيه نظام طلبات —
        // نعتبرهم معتمدين فعلياً (verified) عشان ما تختفي شارتهم فجأة بعد الترحيل.
        verified: true,
      },
    });
  }
  console.log('✓ الموردون' + (skippedSupplierCategories ? ` (${skippedSupplierCategories} بفئة غير معروفة)` : ''));

  let orphanedSupplierRefs = 0;
  for (const p of data.products) {
    const supplierId = p.supplier && supplierIds.has(p.supplier) ? p.supplier : null;
    if (p.supplier && !supplierId) {
      orphanedSupplierRefs++;
      console.warn(`⚠ منتج "${p.name}" (${p.id}) يشاور على مورد غير موجود "${p.supplier}" — أُزيل الربط`);
    }
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        categoryId: p.category, name: p.name, desc: p.desc, price: p.price, unit: p.unit,
        emoji: p.emoji, tags: p.tags, supplierId, qcDate: p.qcDate ?? null,
      },
      create: {
        id: p.id, categoryId: p.category, name: p.name, desc: p.desc, price: p.price, unit: p.unit,
        emoji: p.emoji, tags: p.tags, supplierId, qcDate: p.qcDate ?? null,
      },
    });
  }
  console.log('✓ المنتجات' + (orphanedSupplierRefs ? ` (${orphanedSupplierRefs} بربط مورد خربان تم تجاهله)` : ''));

  for (const t of data.trips) {
    await prisma.trip.upsert({
      where: { id: t.id },
      update: { name: t.name, days: t.days, emoji: t.emoji, desc: t.desc, rating: t.rating ?? null, reviewCount: t.reviewCount ?? null, reviews: t.reviews ?? [] },
      create: { id: t.id, name: t.name, days: t.days, emoji: t.emoji, desc: t.desc, rating: t.rating ?? null, reviewCount: t.reviewCount ?? null, reviews: t.reviews ?? [] },
    });
    // نمسح عناصر الحقيبة القديمة (لو موجودة من تشغيل سابق) ونعيد إدخالها — أبسط من upsert جزئي على قائمة عناصر
    await prisma.tripItem.deleteMany({ where: { tripId: t.id } });
    for (const item of t.items) {
      await prisma.tripItem.create({ data: { tripId: t.id, productId: item.id, qty: item.qty } });
    }
  }
  console.log('✓ الحقائب وعناصرها');

  const counts = {
    categories: await prisma.category.count(),
    suppliers: await prisma.supplier.count(),
    products: await prisma.product.count(),
    trips: await prisma.trip.count(),
    tripItems: await prisma.tripItem.count(),
  };
  console.log('عدد السجلات بقاعدة البيانات بعد النقل:', counts);
  console.log('قارني هذي الأعداد بأعداد المصدر أعلاه قبل ما تكملين لخطوة تبديل DataStoreService.');
}

main()
  .catch(err => {
    console.error('فشل النقل:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
