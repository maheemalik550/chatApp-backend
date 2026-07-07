import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
    app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('My CHAT APP')
    .setDescription('CHAT APP API Documentation')
    .setVersion('1.0')
    .addBearerAuth() // For JWT Authentication
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);

  console.log(`Application running on: http://localhost:3000`);
  console.log(`Swagger Docs: http://localhost:3000/api-docs`);
}

bootstrap();