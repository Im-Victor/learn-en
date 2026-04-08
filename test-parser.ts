import { getLatestChunks } from './lib/parser';

const chunks = getLatestChunks('JOURNAL.md');
console.log(JSON.stringify(chunks.slice(0, 3), null, 2));
