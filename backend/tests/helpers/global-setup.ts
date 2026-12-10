import { rebuildTestDatabase } from './migrate';

export default async function globalSetup(): Promise<void> {
  const url =
    process.env.TEST_DATABASE_URL ??
    'postgresql://USER:PASSWORD@localhost:5432/eventora_test';
  await rebuildTestDatabase(url);
}
