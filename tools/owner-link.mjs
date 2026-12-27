// Makes a link for a new owner of the admin panel. It works once, for 7 days.
//   node tools/owner-link.mjs "Name" https://palace-hostel.pages.dev > /tmp/link.txt
// The first line is the link. Give it only to that person. The second line is the database command:
//   wrangler d1 execute palace-hostel --remote --command "<second line>"
import { createHash, randomBytes } from 'node:crypto';
const [name = 'Owner', site = 'https://palace-hostel.pages.dev'] = process.argv.slice(2), token = randomBytes(32).toString('hex');
console.log(`${site}/admin/#link=${token}`);
console.log(`INSERT INTO links VALUES ('${createHash('sha256').update(token).digest('hex')}', 'owner', '${name.replace(/'/g, "''")}', NULL, ${Date.now() + 7 * 864e5})`);
