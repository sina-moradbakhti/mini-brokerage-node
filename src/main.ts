import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // START MICROSERVICES
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://localhost:5672'],
      queue: 'main_queue_v4',
      noAck: false,
      queueOptions: {
        durable: true,
        messageTtl: 5000, // 5 sec delay
        deadLetterExchange: 'dlx_exchange',
        deadLetterRoutingKey: 'user.retry',
      },
    },
  });

  await app.startAllMicroservices();
  // START MICROSERVICES

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
