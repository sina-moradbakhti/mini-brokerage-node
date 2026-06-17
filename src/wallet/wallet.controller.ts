import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from 'src/auth/jwt/jwt.guard';
import { DepositDto } from './dto/deposit.dto';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @UseGuards(JwtAuthGuard)
  @Post('deposit')
  async deposit(@Req() req, @Body() dto: DepositDto) {
    return this.walletService.deposit(req.user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('withdraw')
  withdraw(@Req() req, @Body() dto: DepositDto) {
    return this.walletService.withdraw(req.user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('balance')
  getBalance(@Req() req) {
    return this.walletService.getBalance(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get('transactions')
  getTransactions(@Req() req) {
    return this.walletService.getTransactions(req.user.sub);
  }
}
