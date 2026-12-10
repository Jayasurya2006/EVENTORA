import path from 'node:path';
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Standard configuration: the Prisma CLI uses its normal schema engine.
// PRISMA_JS_ENGINE=1 is an opt-in for locked-down sandboxes where the engine
// binaries cannot be downloaded (uses the WASM schema engine + pg driver adapter).
const base = {
  schema: path.join('prisma', 'schema.prisma'),
  migrations: { path: path.join('prisma', 'migrations'), seed: 'tsx prisma/seed.ts' },
};

async function jsEngineExtras() {
  const { PrismaPg } = await import('@prisma/adapter-pg');
  return {
    experimental: { adapter: true as const },
    engine: 'js' as const,
    adapter: async () => new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  };
}

export default defineConfig(
  process.env.PRISMA_JS_ENGINE === '1' ? { ...base, ...(await jsEngineExtras()) } : base,
);
