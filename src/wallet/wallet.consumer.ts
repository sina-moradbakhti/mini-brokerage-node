import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { WalletService } from './wallet.service';

@Controller()
export class WalletConsumer {
  constructor(private readonly walletService: WalletService) {
    console.log('CONSUMER INSTANCE STARTED');
  }

  @EventPattern('user.created')
  async handleUserCreated(@Payload() data: any, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const message = context.getMessage();

    try {
      console.log('🔥 processing', data);

      await this.walletService.createWallet(data.userId);

      channel.ack(message);
    } catch (err) {
      console.log('❌ failed → send to retry queue');

      channel.nack(message, false, false); // ❌ no requeue
    }
  }
}
