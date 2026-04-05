const adapter = require('@prisma/adapter-libsql');
console.log('Keys:', Object.keys(adapter));
if (adapter.default) console.log('Default Keys:', Object.keys(adapter.default));
