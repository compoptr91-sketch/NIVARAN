import { authService } from '../backend/src/apps/auth/services/auth.service.js';
import { db } from '../backend/src/db/client.js';
import { users } from '../backend/src/db/schema/users.schema.js';
import { hashData } from '../backend/src/utils/hash.util.js';

async function main() {
  const hash = await hashData('password123');
  console.log('Testing login logic');
  try {
    const signup1 = await authService.signup('Admin User', 'admin@test.com', 'password123');
    console.log('Signup admin:', signup1);
  } catch(e) {
    console.log('Admin may already exist');
  }

  try {
    const signup2 = await authService.signup('Normal User', 'user@test.com', 'password123');
    console.log('Signup user:', signup2);
  } catch(e) {
    console.log('User may already exist');
  }

  // force verify
  try {
    await db.update(users).set({ verified: true });
  } catch (e) {
    console.log('could not force verify, maybe using mock');
  }

  // Test admin logging in as user
  try {
    console.log('Testing Admin logging in as USER...');
    await authService.login('admin@test.com', 'password123', 'USER');
    console.log('SUCCESS! Admin logged in as USER.');
  } catch (e: any) {
    console.log('FAILED (expected):', e.message);
  }

  // Test user logging in as admin
  try {
    console.log('Testing User logging in as ADMIN...');
    await authService.login('user@test.com', 'password123', 'ADMIN');
    console.log('SUCCESS! User logged in as ADMIN.');
  } catch (e: any) {
    console.log('FAILED (expected):', e.message);
  }
}

main().catch(console.error);
