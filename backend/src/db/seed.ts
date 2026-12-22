import { dbHandle, db } from './client.js';
import { seedDatabase } from './seed-run.js';
import { CHAPTERS } from './seed-data.js';

await seedDatabase(db);
console.log(`✓ Seed xong (${CHAPTERS.length} chương)`);
await dbHandle.close();
