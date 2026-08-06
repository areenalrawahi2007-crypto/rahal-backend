import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { AdminAuthGuard } from '../admin/admin-auth.guard';

// طابور مراجعة الإدارة — قبول/رفض الطلبات، معاينة مستندات التراخيص، تنبيهات انتهاء التراخيص.
@Controller('admin/applications')
@UseGuards(AdminAuthGuard)
export class AdminApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Get()
  list(@Query('status') status?: 'PENDING' | 'APPROVED' | 'REJECTED') {
    return this.applications.listApplicationsForAdmin(status);
  }

  @Get('license-alerts')
  licenseAlerts() {
    return this.applications.getLicenseAlerts();
  }

  @Get('documents/:id/url')
  documentUrl(@Param('id') id: string) {
    return this.applications.getPartnerDocumentUrl(id).then(url => ({ url }));
  }

  @Post('supplier/:id/approve')
  approveSupplier(@Param('id') id: string, @Body('reviewNote') reviewNote?: string) {
    return this.applications.approveSupplierApplication(id, reviewNote || null);
  }

  @Post('supplier/:id/reject')
  rejectSupplier(@Param('id') id: string, @Body('reviewNote') reviewNote?: string) {
    return this.applications.rejectSupplierApplication(id, reviewNote || null);
  }

  @Post('partner/:id/approve')
  approvePartner(@Param('id') id: string, @Body('reviewNote') reviewNote?: string) {
    return this.applications.approvePartnerApplication(id, reviewNote || null);
  }

  @Post('partner/:id/reject')
  rejectPartner(@Param('id') id: string, @Body('reviewNote') reviewNote?: string) {
    return this.applications.rejectPartnerApplication(id, reviewNote || null);
  }
}
