import 'dotenv/config';
import { rebuildTestDatabase } from './migrate';

export default async function globalSetup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error(
      'TEST_DATABASE_URL is not set. Copy .env.example to .env and set it to your *_test database.',
    );
  }
  await rebuildTestDatabase(url);
}
