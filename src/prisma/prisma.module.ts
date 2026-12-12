import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/**
 * PrismaModule exports PrismaService so feature modules can access the database.
 */
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
