import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString }, { schema: process.env.REPRO_DB_SCHEMA });
const prisma = new PrismaClient({ adapter });

export { prisma };
