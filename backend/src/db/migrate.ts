import { dbHandle } from './client.js';

console.log(`→ Chạy migration (${dbHandle.driver})...`);
await dbHandle.migrate();
console.log('✓ Migration xong');
await dbHandle.close();
