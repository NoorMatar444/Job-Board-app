import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3001',
    credentials: true,
  });

  // Validate every @Body() / @Query() / @Param() DTO before the route handler runs.
  app.useGlobalPipes(
    new ValidationPipe({
      // Strip properties not declared on the DTO.
      whitelist: true,
      // Reject the request (400) if extra properties are sent.
      forbidNonWhitelisted: true,
      // Apply class-transformer (e.g. string query params → number/date).
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();