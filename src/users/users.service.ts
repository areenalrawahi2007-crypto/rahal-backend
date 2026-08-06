import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByPhone(phone: string) {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  // يُستدعى بعد نجاح التحقق برمز الواتساب — يجيب المستخدم الحالي أو يسوي واحد جديد بدور "عميل" افتراضياً
  async findOrCreateByPhone(phone: string, name?: string) {
    const existing = await this.findByPhone(phone);
    if (existing) {
      return this.prisma.user.update({
        where: { id: existing.id },
        data: { lastLoginAt: new Date(), ...(name && !existing.name ? { name } : {}) },
      });
    }
    return this.prisma.user.create({
      data: { phone, name, role: UserRole.CUSTOMER, lastLoginAt: new Date() },
    });
  }

  updateRole(userId: string, role: UserRole) {
    return this.prisma.user.update({ where: { id: userId }, data: { role } });
  }
}
