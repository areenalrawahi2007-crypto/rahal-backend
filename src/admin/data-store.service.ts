import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Store, Product, Trip, Supplier } from './data-store.types';

// بديل الملف الأصلي (كان يخزّن كل شي بملف store.json محلي) — نفس الدوال والتوقيعات بالضبط
// عشان AdminController وDataController ما يحتاجون أي تعديل، بس الداخل الحين Postgres عبر Prisma.
@Injectable()
export class DataStoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<Store> {
    const [categories, products, suppliers, trips] = await Promise.all([
      this.prisma.category.findMany(),
      this.prisma.product.findMany(),
      this.prisma.supplier.findMany(),
      this.prisma.trip.findMany({ include: { items: true } }),
    ]);

    const categorySvg: Record<string, string> = {};
    categories.forEach(c => { if (c.svg) categorySvg[c.id] = c.svg; });

    return {
      categories: categories.map(c => ({ id: c.id, page: c.page, name: c.name, desc: c.desc, icon: c.icon })),
      categorySvg,
      products: products.map(p => ({
        id: p.id, category: p.categoryId, name: p.name, desc: p.desc,
        price: Number(p.price), unit: p.unit, emoji: p.emoji, tags: p.tags,
        supplier: p.supplierId ?? undefined, qcDate: p.qcDate ?? undefined,
      })),
      suppliers: suppliers.map(s => ({
        id: s.id, name: s.name, category: s.categoryId, initials: s.initials,
        rating: s.rating, city: s.city, tags: s.tags, verified: s.verified,
      })),
      trips: trips.map(t => ({
        id: t.id, name: t.name, days: t.days, emoji: t.emoji, desc: t.desc,
        items: t.items.map(i => ({ id: i.productId, qty: i.qty })),
        rating: t.rating ?? undefined, reviewCount: t.reviewCount ?? undefined, reviews: t.reviews,
      })),
    };
  }

  // ---- منتجات ----
  async addProduct(input: Omit<Product, 'id'>): Promise<Product> {
    const p = await this.prisma.product.create({
      data: {
        id: randomId('p'), categoryId: input.category, name: input.name, desc: input.desc,
        price: input.price, unit: input.unit, emoji: input.emoji, tags: input.tags,
        supplierId: input.supplier ?? null, qcDate: input.qcDate ?? null,
      },
    });
    return toProduct(p);
  }

  async updateProduct(id: string, input: Partial<Omit<Product, 'id'>>): Promise<Product | null> {
    try {
      const p = await this.prisma.product.update({
        where: { id },
        data: {
          ...(input.category !== undefined && { categoryId: input.category }),
          ...(input.name !== undefined && { name: input.name }),
          ...(input.desc !== undefined && { desc: input.desc }),
          ...(input.price !== undefined && { price: input.price }),
          ...(input.unit !== undefined && { unit: input.unit }),
          ...(input.emoji !== undefined && { emoji: input.emoji }),
          ...(input.tags !== undefined && { tags: input.tags }),
          ...(input.supplier !== undefined && { supplierId: input.supplier || null }),
          ...(input.qcDate !== undefined && { qcDate: input.qcDate || null }),
        },
      });
      return toProduct(p);
    } catch {
      return null;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      await this.prisma.product.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // ---- موردون ----
  // "verified" مو جزء من مدخلات الأدمن — موردون مُضافون يدوياً يُعتبرون معتمدين تلقائياً (يُحدَّد بالأسفل)
  async addSupplier(input: Omit<Supplier, 'id' | 'verified'>): Promise<Supplier> {
    const s = await this.prisma.supplier.create({
      data: {
        id: randomId('s'), name: input.name, categoryId: input.category, initials: input.initials,
        rating: input.rating, city: input.city, tags: input.tags,
        // موردون مُضافون يدوياً من لوحة الإدارة (مسار قديم قبل نظام الطلبات) — نعتبرهم معتمدين مباشرة
        kind: 'GOODS', verified: true,
      },
    });
    return toSupplier(s);
  }

  async updateSupplier(id: string, input: Partial<Omit<Supplier, 'id'>>): Promise<Supplier | null> {
    try {
      const s = await this.prisma.supplier.update({
        where: { id },
        data: {
          ...(input.name !== undefined && { name: input.name }),
          ...(input.category !== undefined && { categoryId: input.category }),
          ...(input.initials !== undefined && { initials: input.initials }),
          ...(input.rating !== undefined && { rating: input.rating }),
          ...(input.city !== undefined && { city: input.city }),
          ...(input.tags !== undefined && { tags: input.tags }),
        },
      });
      return toSupplier(s);
    } catch {
      return null;
    }
  }

  async deleteSupplier(id: string): Promise<boolean> {
    try {
      await this.prisma.supplier.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // ---- رحلات ----
  async addTrip(input: Omit<Trip, 'id'>): Promise<Trip> {
    const id = randomId('t');
    const t = await this.prisma.trip.create({
      data: {
        id, name: input.name, days: input.days, emoji: input.emoji, desc: input.desc,
        rating: input.rating ?? null, reviewCount: input.reviewCount ?? null, reviews: input.reviews ?? [],
        items: { create: input.items.map(i => ({ productId: i.id, qty: i.qty })) },
      },
      include: { items: true },
    });
    return toTrip(t);
  }

  async updateTrip(id: string, input: Partial<Omit<Trip, 'id'>>): Promise<Trip | null> {
    try {
      if (input.items) {
        await this.prisma.tripItem.deleteMany({ where: { tripId: id } });
      }
      const t = await this.prisma.trip.update({
        where: { id },
        data: {
          ...(input.name !== undefined && { name: input.name }),
          ...(input.days !== undefined && { days: input.days }),
          ...(input.emoji !== undefined && { emoji: input.emoji }),
          ...(input.desc !== undefined && { desc: input.desc }),
          ...(input.rating !== undefined && { rating: input.rating }),
          ...(input.reviewCount !== undefined && { reviewCount: input.reviewCount }),
          ...(input.reviews !== undefined && { reviews: input.reviews }),
          ...(input.items !== undefined && { items: { create: input.items.map(i => ({ productId: i.id, qty: i.qty })) } }),
        },
        include: { items: true },
      });
      return toTrip(t);
    } catch {
      return null;
    }
  }

  async deleteTrip(id: string): Promise<boolean> {
    try {
      await this.prisma.trip.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // يبني نفس شكل data.js الأصلي (متغيّرات JS عامة) عشان الموقع يقدر يحمّله بـ <script src>.
  async renderAsJs(): Promise<string> {
    const s = await this.getAll();
    return [
      '// يُولَّد تلقائيًا من خادم رحال — لا تعدّله يدويًا، عدّل من لوحة الإدارة',
      `const CATEGORIES = ${JSON.stringify(s.categories)};`,
      `const CATEGORY_SVG = ${JSON.stringify(s.categorySvg)};`,
      `const PRODUCTS = ${JSON.stringify(s.products)};`,
      `const SUPPLIERS = ${JSON.stringify(s.suppliers)};`,
      `const TRIPS = ${JSON.stringify(s.trips)};`,
      '',
    ].join('\n');
  }
}

function randomId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function toProduct(p: { id: string; categoryId: string; name: string; desc: string; price: unknown; unit: string; emoji: string; tags: string[]; supplierId: string | null; qcDate: string | null }): Product {
  return {
    id: p.id, category: p.categoryId, name: p.name, desc: p.desc,
    price: Number(p.price), unit: p.unit, emoji: p.emoji, tags: p.tags,
    supplier: p.supplierId ?? undefined, qcDate: p.qcDate ?? undefined,
  };
}

function toSupplier(s: { id: string; name: string; categoryId: string; initials: string; rating: number; city: string; tags: string[]; verified: boolean }): Supplier {
  return { id: s.id, name: s.name, category: s.categoryId, initials: s.initials, rating: s.rating, city: s.city, tags: s.tags, verified: s.verified };
}

function toTrip(t: { id: string; name: string; days: number; emoji: string; desc: string; rating: number | null; reviewCount: number | null; reviews: string[]; items: { productId: string; qty: number }[] }): Trip {
  return {
    id: t.id, name: t.name, days: t.days, emoji: t.emoji, desc: t.desc,
    items: t.items.map(i => ({ id: i.productId, qty: i.qty })),
    rating: t.rating ?? undefined, reviewCount: t.reviewCount ?? undefined, reviews: t.reviews,
  };
}
