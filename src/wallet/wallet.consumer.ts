import { WalletService } from './wallet.service';
import { RabbitSubscribe, Nack } from '@golevelup/nestjs-rabbitmq';
import { Injectable } from '@nestjs/common';
import * as amqplib from 'amqplib';

@Injectable()
export class WalletConsumer {
  constructor(private readonly walletService: WalletService) {
    console.log('CONSUMER INSTANCE STARTED');
  }

  @RabbitSubscribe({
    exchange: 'main_exchange',
    routingKey: 'user.created',
    queue: 'main_queue_v5',
    queueOptions: {
      // ✅ must match rabbitmq.module.ts exactly
      durable: true,
      arguments: {
        'x-dead-letter-exchange': 'dlx_exchange',
        'x-dead-letter-routing-key': 'user.retry',
      },
    },
  })
  async handleUserCreated(
    data: { userId: string; email: string },
    amqpMsg: amqplib.ConsumeMessage,
  ) {
    const retryCount =
      amqpMsg.properties.headers?.['x-death']?.find(
        (x) => x.queue === 'main_queue_v5',
      )?.count ?? 0;

    console.log('Retry Count:', retryCount);

    try {
      console.log('🔥 processing', data);
      await this.walletService.createWallet(data.userId, retryCount);
    } catch (err) {
      console.log('❌ Failed → sending to retry queue', err);
      return new Nack(false);
    }
  }
}
