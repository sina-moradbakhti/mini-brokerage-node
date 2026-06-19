import { Module } from '@nestjs/common';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';

@Module({
  imports: [
    RabbitMQModule.forRoot({
      uri: 'amqp://localhost:5672',
      exchanges: [
        {
          name: 'main_exchange',
          type: 'direct',
        },
        {
          name: 'dlx_exchange',
          type: 'direct',
        },
      ],
      queues: [
        {
          name: 'main_queue_v5',
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'dlx_exchange',
              'x-dead-letter-routing-key': 'user.retry',
            },
          },
        },
        {
          name: 'main_queue_v5_retry',
          exchange: 'dlx_exchange', // ✅ bind to dlx_exchange
          routingKey: 'user.retry', // ✅ with routing key user.retry
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'main_exchange',
              'x-dead-letter-routing-key': 'user.created',
              'x-message-ttl': 5000,
            },
          },
        },
      ],
      connectionInitOptions: { wait: true },
    }),
  ],
  exports: [RabbitMQModule],
})
export class MyRabbitMQModule {}
