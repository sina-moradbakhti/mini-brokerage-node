import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          queue: 'main_queue_v4',
          noAck: true,
          queueOptions: {
            durable: true,
            messageTtl: 5000, // ← must match main.ts
            deadLetterExchange: 'dlx_exchange',
            deadLetterRoutingKey: 'user.retry',
          },
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class RabbitMQModule {}
