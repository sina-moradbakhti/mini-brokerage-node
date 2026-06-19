import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { WalletConsumer } from './wallet.consumer';
import { MyRabbitMQModule } from 'src/rabbitmq/rabbitmq.module';

@Module({
  imports: [PrismaModule, JwtModule, MyRabbitMQModule],
  controllers: [WalletController],
  providers: [WalletService, WalletConsumer],
})
export class WalletModule {}
