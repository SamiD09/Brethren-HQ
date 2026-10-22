import 'dotenv/config';
import { assertDatabaseHostAllowed } from '@/server/db/guards';

// Guard check during test runner initialization
const targetUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
if (targetUrl && !targetUrl.includes('dummy')) {
  assertDatabaseHostAllowed('unit-test', targetUrl);
}
