import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '@prisma/client';

export type JwtPayload = { sub: string; phone: string; role: UserRole };

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  issueToken(user: User): string {
    const payload: JwtPayload = { sub: user.id, phone: user.phone, role: user.role };
    return this.jwtService.sign(payload);
  }
}
