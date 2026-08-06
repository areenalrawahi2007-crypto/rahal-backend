import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { DataStoreService } from './data-store.service';
import { AdminAuthGuard } from './admin-auth.guard';
import { ProductDto } from './dto/product.dto';
import { SupplierDto } from './dto/supplier.dto';
import { TripDto } from './dto/trip.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly dataStore: DataStoreService) {}

  // نقطة عامة (بدون حماية) تتحقق من كلمة المرور فقط — تستخدمها شاشة الدخول بلوحة الإدارة.
  @Post('login')
  login(@Body('password') password: string) {
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
      throw new UnauthorizedException('كلمة المرور غير صحيحة');
    }
    return { ok: true };
  }

  // تتحقق إن مفتاح الأدمن المحفوظ بالمتصفح لسا صالح — تستخدمها admin.html عند فتح الصفحة.
  @UseGuards(AdminAuthGuard)
  @Get('verify')
  verify() {
    return { ok: true };
  }

  // نسخة JSON كاملة من المتجر — تستخدمها لوحة الإدارة لعرض/تحديث الجداول فورًا بعد أي تعديل.
  @UseGuards(AdminAuthGuard)
  @Get('data')
  getData() {
    return this.dataStore.getAll();
  }

  // ---- منتجات ----
  @UseGuards(AdminAuthGuard)
  @Post('products')
  addProduct(@Body() dto: ProductDto) {
    return this.dataStore.addProduct(dto);
  }

  @UseGuards(AdminAuthGuard)
  @Put('products/:id')
  async updateProduct(@Param('id') id: string, @Body() dto: Partial<ProductDto>) {
    const updated = await this.dataStore.updateProduct(id, dto);
    if (!updated) throw new NotFoundException('المنتج غير موجود');
    return updated;
  }

  @UseGuards(AdminAuthGuard)
  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    const ok = await this.dataStore.deleteProduct(id);
    if (!ok) throw new NotFoundException('المنتج غير موجود');
    return { ok: true };
  }

  // ---- موردون ----
  @UseGuards(AdminAuthGuard)
  @Post('suppliers')
  addSupplier(@Body() dto: SupplierDto) {
    return this.dataStore.addSupplier(dto);
  }

  @UseGuards(AdminAuthGuard)
  @Put('suppliers/:id')
  async updateSupplier(@Param('id') id: string, @Body() dto: Partial<SupplierDto>) {
    const updated = await this.dataStore.updateSupplier(id, dto);
    if (!updated) throw new NotFoundException('المورد غير موجود');
    return updated;
  }

  @UseGuards(AdminAuthGuard)
  @Delete('suppliers/:id')
  async deleteSupplier(@Param('id') id: string) {
    const ok = await this.dataStore.deleteSupplier(id);
    if (!ok) throw new NotFoundException('المورد غير موجود');
    return { ok: true };
  }

  // ---- رحلات ----
  @UseGuards(AdminAuthGuard)
  @Post('trips')
  addTrip(@Body() dto: TripDto) {
    return this.dataStore.addTrip(dto);
  }

  @UseGuards(AdminAuthGuard)
  @Put('trips/:id')
  async updateTrip(@Param('id') id: string, @Body() dto: Partial<TripDto>) {
    const updated = await this.dataStore.updateTrip(id, dto);
    if (!updated) throw new NotFoundException('الرحلة غير موجودة');
    return updated;
  }

  @UseGuards(AdminAuthGuard)
  @Delete('trips/:id')
  async deleteTrip(@Param('id') id: string) {
    const ok = await this.dataStore.deleteTrip(id);
    if (!ok) throw new NotFoundException('الرحلة غير موجودة');
    return { ok: true };
  }
}
