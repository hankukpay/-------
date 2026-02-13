import './env-config';
import { db } from '@/lib/db';

async function testDb() {
  const resp = await db.execute('SELECT * FROM merchants');
  console.log(JSON.stringify(resp));
}

testDb();