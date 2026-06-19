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
        // 🟡 WALLET
        {
          name: 'wallet_queue',
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'dlx_exchange',
              'x-dead-letter-routing-key': 'wallet.retry',
            },
          },
        },

        {
          name: 'wallet_queue_retry',
          exchange: 'dlx_exchange',
          routingKey: 'wallet.retry',
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'main_exchange',
              'x-dead-letter-routing-key': 'user.created',
              'x-message-ttl': 5000,
            },
          },
        },

        // 🟢 EMAIL
        {
          name: 'email_queue',
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'dlx_exchange',
              'x-dead-letter-routing-key': 'email.retry',
            },
          },
        },

        {
          name: 'email_queue_retry',
          exchange: 'dlx_exchange',
          routingKey: 'email.retry',
          options: {
            durable: true,
            arguments: {
              'x-dead-letter-exchange': 'main_exchange',
              'x-dead-letter-routing-key': 'user.email.send',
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
