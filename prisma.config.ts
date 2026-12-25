import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile?.('.env');
  process.loadEnvFile?.('.env.local');
} catch {
  // Ignore if .env files are not present
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
