import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors(); // موقع rahal-website يشتغل على دومين مختلف (Vercel)، لازم CORS مفعّل
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`خادم رحال شغّال على المنفذ ${port}`);
  console.log(`افتح http://localhost:${port}/whatsapp/qr لربط واتساب أول مرة`);
}

bootstrap();
