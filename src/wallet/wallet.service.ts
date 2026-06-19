import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DepositDto } from './dto/deposit.dto';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';

@Injectable()
export class WalletService {
  constructor(
    private prisma: PrismaService,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  // 💰 DEPOSIT
  async deposit(userId: string, dto: DepositDto) {
    if (dto.amount <= 0) {
      throw new ConflictException('Amount must be greater than 0');
    }

    const lockKey = `lock:wallet:${userId}`;

    const lock = await (this.redis as any).set(lockKey, '1', 'NX', 'EX', 5);

    if (!lock) {
      throw new ConflictException('Another transaction in progress');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const wallet = await tx.wallet.findUnique({
          where: { userId },
        });

        if (!wallet) {
          throw new ConflictException('Wallet not found');
        }

        // ⏱ simulate processing delay
        await new Promise((res) => setTimeout(res, 3000));

        const updatedWallet = await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: {
              increment: dto.amount,
            },
          },
        });

        await tx.transaction.create({
          data: {
            walletId: wallet.id,
            amount: dto.amount,
            type: 'DEPOSIT',
          },
        });

        return {
          success: true,
          balance: updatedWallet.balance,
        };
      });
    } finally {
      await this.redis.del(lockKey);
    }
  }

  async withdraw(userId: string, dto: DepositDto) {
    const lockKey = `lock:wallet:${userId}`;

    const lock = await (this.redis as any).set(lockKey, '1', 'NX', 'EX', 5);

    if (!lock) {
      throw new ConflictException('Another transaction in progress');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const wallet = await tx.wallet.findUniqueOrThrow({
          where: { userId },
        });

        if (wallet.balance.toNumber() < dto.amount) {
          throw new ConflictException('Insufficient balance');
        }

        // ⏱ simulate processing delay
        await new Promise((res) => setTimeout(res, 3000));

        const updatedWallet = await tx.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: {
              decrement: dto.amount,
            },
          },
        });

        await tx.transaction.create({
          data: {
            walletId: wallet.id,
            amount: dto.amount,
            type: 'WITHDRAW',
          },
        });

        return {
          success: true,
          balance: updatedWallet.balance,
        };
      });
    } finally {
      await this.redis.del(lockKey);
    }
  }

  async getBalance(userId: string) {
    const cacheKey = `wallet:balance:${userId}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return { balance: Number(cached), source: 'cache' };
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) throw new Error('Wallet not found');

    await this.redis.set(cacheKey, wallet.balance.toString(), 'EX', 60);

    return { balance: wallet.balance, source: 'db' };
  }

  async getTransactions(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    const transactions = await this.prisma.transaction.findMany({
      where: {
        walletId: wallet.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      walletId: wallet.id,
      transactions,
    };
  }

  // 🧠 EVENT: user.created
  // @OnEvent('user.created', { async: true })
  // async handleUserCreated(payload: { userId: string; email: string }) {
  //   try {
  //     console.log('🔥 EVENT RECEIVED:', payload);

  //     // ❗ idempotency (خیلی مهم برای RabbitMQ بعداً)
  //     const existing = await this.prisma.wallet.findUnique({
  //       where: { userId: payload.userId },
  //     });

  //     if (existing) return;

  //     await this.prisma.wallet.create({
  //       data: {
  //         userId: payload.userId,
  //         balance: 0,
  //       },
  //     });

  //     console.log('💰 Wallet created for user:', payload.userId);
  //   } catch (err) {
  //     console.error('Wallet creation failed:', err);
  //   }
  // }

  async createWallet(userId: string, retryCount: number) {
    // ✅ idempotency — wallet already exists, skip silently
    const existing = await this.prisma.wallet.findUnique({ where: { userId } });
    if (existing) {
      console.log('⚠️ Wallet already exists, skipping');
      return existing;
    }

    console.log(`🧪 createWallet attempt: ${retryCount}`);

    // ❌ دو بار اول fail
    if (retryCount < 3) {
      console.log('💥 Simulated failure');
      throw new Error('Simulated wallet creation error');
    }

    // ✅ بار سوم موفق
    console.log('✅ Wallet created');
    return this.prisma.wallet.create({
      data: {
        userId,
        balance: 0,
      },
    });
  }
}
