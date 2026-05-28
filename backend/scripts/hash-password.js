/**
 * Generate a bcrypt hash for a password. Usage:
 *   node scripts/hash-password.js mySecretPassword
 */
import bcrypt from 'bcryptjs';

const pwd = process.argv[2];
if (!pwd) {
  console.error('Usage: node scripts/hash-password.js <password>');
  process.exit(1);
}
console.log(bcrypt.hashSync(pwd, 10));
