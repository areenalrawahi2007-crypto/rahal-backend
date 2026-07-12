import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { Store, Product, Trip, Supplier } from './data-store.types';
import { SEED_DATA } from './seed-data';

function randomId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// تخزين بسيط بصيغة JSON على مسار دائم (نفس Volume المستخدم لجلسة واتساب على Railway).
// كافٍ لسيرفر واحد. لو المشروع كبر لاحقًا، هذا أول مكان يحتاج ينتقل لقاعدة بيانات حقيقية (Postgres مثلاً).
@Injectable()
export class DataStoreService implements OnModuleInit {
  private readonly logger = new Logger(DataStoreService.name);
  private readonly dataDir = process.env.WA_SESSION_DIR
    ? path.dirname(process.env.WA_SESSION_DIR)
    : path.join(os.homedir(), '.rahal-data');
  private readonly filePath = path.join(this.dataDir, 'store.json');
  private store: Store = SEED_DATA;

  async onModuleInit() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      this.store = JSON.parse(raw);
      this.logger.log(`تحميل بيانات المتجر من ${this.filePath}`);
    } catch {
      this.store = structuredClone(SEED_DATA);
      await this.persist();
      this.logger.log(`ما فيه ملف بيانات سابق — تم إنشاء نسخة أولية بـ ${this.filePath}`);
    }
  }

  private async persist(): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(this.store, null, 2), 'utf-8');
  }

  getAll(): Store {
    return this.store;
  }

  // ---- منتجات ----
  addProduct(input: Omit<Product, 'id'>): Product {
    const product: Product = { ...input, id: randomId('p') };
    this.store.products.push(product);
    this.persist();
    return product;
  }

  updateProduct(id: string, input: Partial<Omit<Product, 'id'>>): Product | null {
    const item = this.store.products.find(p => p.id === id);
    if (!item) return null;
    Object.assign(item, input);
    this.persist();
    return item;
  }

  deleteProduct(id: string): boolean {
    const before = this.store.products.length;
    this.store.products = this.store.products.filter(p => p.id !== id);
    if (this.store.products.length !== before) {
      this.persist();
      return true;
    }
    return false;
  }

  // ---- موردون ----
  addSupplier(input: Omit<Supplier, 'id'>): Supplier {
    const supplier: Supplier = { ...input, id: randomId('s') };
    this.store.suppliers.push(supplier);
    this.persist();
    return supplier;
  }

  updateSupplier(id: string, input: Partial<Omit<Supplier, 'id'>>): Supplier | null {
    const item = this.store.suppliers.find(s => s.id === id);
    if (!item) return null;
    Object.assign(item, input);
    this.persist();
    return item;
  }

  deleteSupplier(id: string): boolean {
    const before = this.store.suppliers.length;
    this.store.suppliers = this.store.suppliers.filter(s => s.id !== id);
    if (this.store.suppliers.length !== before) {
      this.persist();
      return true;
    }
    return false;
  }

  // ---- رحلات ----
  addTrip(input: Omit<Trip, 'id'>): Trip {
    const trip: Trip = { ...input, id: randomId('t') };
    this.store.trips.push(trip);
    this.persist();
    return trip;
  }

  updateTrip(id: string, input: Partial<Omit<Trip, 'id'>>): Trip | null {
    const item = this.store.trips.find(t => t.id === id);
    if (!item) return null;
    Object.assign(item, input);
    this.persist();
    return item;
  }

  deleteTrip(id: string): boolean {
    const before = this.store.trips.length;
    this.store.trips = this.store.trips.filter(t => t.id !== id);
    if (this.store.trips.length !== before) {
      this.persist();
      return true;
    }
    return false;
  }

  // يبني نفس شكل data.js الأصلي (متغيّرات JS عامة) عشان الموقع يقدر يحمّله بـ <script src>.
  renderAsJs(): string {
    const s = this.store;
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
