import { Module } from '@nestjs/common';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { WalletConsumer } from './wallet.consumer';

@Module({
  imports: [PrismaModule, JwtModule],
  controllers: [WalletController, WalletConsumer],
  providers: [WalletService],
})
export class WalletModule {}
