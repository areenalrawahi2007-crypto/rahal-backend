import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { DataStoreService } from './data-store.service';

// نقطة عامة (بدون حماية) — موقع rahal-website يحمّلها بدل data.js الثابت،
// حتى تعكس أي تعديل يسويه الأدمن مباشرة بدون ما يحتاج رفع كود جديد للموقع.
@Controller()
export class DataController {
  constructor(private readonly dataStore: DataStoreService) {}

  @Get('data.js')
  async getDataJs(@Res() res: Response) {
    const js = await this.dataStore.renderAsJs();
    res.type('application/javascript').send(js);
  }
}
