import { PrismaClient } from "@prisma/client";

interface GlobalPrisma {
  prisma?: PrismaClient;
}

const globalForPrisma = globalThis as unknown as GlobalPrisma;

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
