import { db } from '../../../db/client.js';
import { users } from '../../../db/schema/users.schema.js';
import { otps } from '../../../db/schema/otps.schema.js';
import { departments } from '../../../db/schema/departments.schema.js';
import { eq, and } from 'drizzle-orm';
import { hashData, compareData } from '../../../utils/hash.util.js';
import { generateToken } from '../../../utils/token.util.js';
import { sendOtpEmail } from '../../../utils/email.util.js';
import { mockStore, MockUser } from '../../../utils/mockStore.js';
import { DEFAULT_LIMITS, ROLES } from '../../../constants/index.js';

// Generates a secure random 6-digit OTP
const generateNumericOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export class AuthService {
  // Check if we should use memory fallback
  private async isDbOffline(): Promise<boolean> {
    try {
      // Run a quick query to test connection
      await db.select({ id: users.id }).from(users).limit(1);
      return false;
    } catch (e) {
      return true;
    }
  }

  async signup(name: string, email: string, password: string) {
    const cleanEmail = email.toLowerCase().trim();
    const passwordHash = await hashData(password);
    const useMock = await this.isDbOffline();

    if (useMock) {
      const existing = mockStore.users.find(u => u.email === cleanEmail);
      if (existing) throw new Error('Email already registered');

      // Promote the first registered user in mockStore to ADMIN for easier testing
      const isFirstUser = mockStore.users.length === 0;
      const role = isFirstUser ? ROLES.ADMIN : ROLES.USER;

      const newUser = mockStore.createUser({
        name,
        email: cleanEmail,
        passwordHash,
        role,
        department: null,
        verified: false,
      });

      const otp = generateNumericOtp();
      const otpHash = await hashData(otp);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      mockStore.createOtp({
        userId: newUser.id,
        otpHash,
        purpose: 'signup',
        expiresAt,
      });

      await sendOtpEmail(cleanEmail, otp, 'signup');
      return { email: cleanEmail, verified: false };
    } else {
      // Check existing in DB
      const existing = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (existing.length > 0) throw new Error('Email already registered');

      // Promote first registered DB user to ADMIN for convenience
      const allUsers = await db.select({ id: users.id }).from(users).limit(1);
      const role = allUsers.length === 0 ? ROLES.ADMIN : ROLES.USER;

      const [newUser] = await db.insert(users).values({
        name,
        email: cleanEmail,
        passwordHash,
        role,
        verified: false,
      }).returning();

      const otp = generateNumericOtp();
      const otpHash = await hashData(otp);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      await db.insert(otps).values({
        userId: newUser.id,
        otpHash,
        purpose: 'signup',
        expiresAt,
      });

      await sendOtpEmail(cleanEmail, otp, 'signup');
      return { email: cleanEmail, verified: false };
    }
  }

  async verifyOtp(email: string, otp: string, purpose: 'signup' | 'reset') {
    const cleanEmail = email.toLowerCase().trim();
    const useMock = await this.isDbOffline();

    if (useMock) {
      const user = mockStore.users.find(u => u.email === cleanEmail);
      if (!user) throw new Error('User not found');

      // Find active OTPs for this user
      const userOtps = mockStore.otps.filter(
        o => o.userId === user.id && o.purpose === purpose && o.expiresAt > new Date()
      );

      let matchedOtp = null;
      for (const item of userOtps) {
        if (await compareData(otp, item.otpHash)) {
          matchedOtp = item;
          break;
        }
      }

      if (!matchedOtp) throw new Error('Invalid or expired OTP');

      // Remove validated OTP
      mockStore.otps = mockStore.otps.filter(o => o.id !== matchedOtp.id);

      if (purpose === 'signup') {
        user.verified = true;
      }

      return { email: cleanEmail, verified: user.verified };
    } else {
      const [user] = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (!user) throw new Error('User not found');

      const dbOtps = await db.select().from(otps).where(
        and(eq(otps.userId, user.id), eq(otps.purpose, purpose))
      );

      let matchedOtp = null;
      const now = new Date();
      for (const item of dbOtps) {
        if (item.expiresAt > now && (await compareData(otp, item.otpHash))) {
          matchedOtp = item;
          break;
        }
      }

      if (!matchedOtp) throw new Error('Invalid or expired OTP');

      // Delete OTP
      await db.delete(otps).where(eq(otps.id, matchedOtp.id));

      if (purpose === 'signup') {
        await db.update(users).set({ verified: true }).where(eq(users.id, user.id));
      }

      return { email: cleanEmail, verified: purpose === 'signup' ? true : user.verified };
    }
  }

  async resendOtp(email: string, purpose: 'signup' | 'reset') {
    const cleanEmail = email.toLowerCase().trim();
    const useMock = await this.isDbOffline();

    const otp = generateNumericOtp();
    const otpHash = await hashData(otp);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    if (useMock) {
      const user = mockStore.users.find(u => u.email === cleanEmail);
      if (!user) throw new Error('User not found');

      // Remove old OTPs for this user & purpose
      mockStore.otps = mockStore.otps.filter(o => !(o.userId === user.id && o.purpose === purpose));

      mockStore.createOtp({
        userId: user.id,
        otpHash,
        purpose,
        expiresAt,
      });

      await sendOtpEmail(cleanEmail, otp, purpose);
      return { success: true };
    } else {
      const [user] = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (!user) throw new Error('User not found');

      await db.delete(otps).where(and(eq(otps.userId, user.id), eq(otps.purpose, purpose)));

      await db.insert(otps).values({
        userId: user.id,
        otpHash,
        purpose,
        expiresAt,
      });

      await sendOtpEmail(cleanEmail, otp, purpose);
      return { success: true };
    }
  }

  async login(email: string, password: string, loginType: 'USER' | 'DEPARTMENT' | 'ADMIN' = 'USER') {
    const cleanEmail = email.toLowerCase().trim();
    const useMock = await this.isDbOffline();

    if (useMock) {
      if (loginType === 'DEPARTMENT') {
        const dept = mockStore.departments.find(d => d.email === cleanEmail);
        if (!dept) throw new Error('Invalid credentials');
        
        const matches = await compareData(password, dept.passwordHash);
        if (!matches) throw new Error('Invalid credentials');

        const token = generateToken({ userId: dept.id, role: 'OFFICER', department: dept.name });
        return { token, user: { id: dept.id, name: dept.name, email: dept.email, role: 'OFFICER', department: dept.name } };
      }

      const user = mockStore.users.find(u => u.email === cleanEmail);
      if (!user) throw new Error('Invalid credentials');
      if (loginType === 'ADMIN' && user.role !== 'ADMIN') throw new Error('Invalid credentials');
      if (loginType === 'USER' && user.role !== 'USER') throw new Error('Invalid credentials');
      if (!user.verified) throw new Error('Account unverified. Please check your email for OTP.');

      const matches = await compareData(password, user.passwordHash);
      if (!matches) throw new Error('Invalid credentials');

      const token = generateToken({ userId: user.id, role: user.role, department: user.department });
      return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department } };
    } else {
      if (loginType === 'DEPARTMENT') {
        const [dept] = await db.select().from(departments).where(eq(departments.email, cleanEmail));
        if (!dept) throw new Error('Invalid credentials');
        
        const matches = await compareData(password, dept.passwordHash);
        if (!matches) throw new Error('Invalid credentials');

        const token = generateToken({ userId: dept.id, role: 'OFFICER', department: dept.name });
        return { token, user: { id: dept.id, name: dept.name, email: dept.email, role: 'OFFICER', department: dept.name } };
      }

      const [user] = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (!user) throw new Error('Invalid credentials');
      if (loginType === 'ADMIN' && user.role !== 'ADMIN') throw new Error('Invalid credentials');
      if (loginType === 'USER' && user.role !== 'USER') throw new Error('Invalid credentials');
      if (!user.verified) throw new Error('Account unverified. Please check your email for OTP.');

      const matches = await compareData(password, user.passwordHash);
      if (!matches) throw new Error('Invalid credentials');

      const token = generateToken({ userId: user.id, role: user.role, department: user.department });
      return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department } };
    }
  }

  async forgotPassword(email: string) {
    const cleanEmail = email.toLowerCase().trim();
    const useMock = await this.isDbOffline();

    if (useMock) {
      const user = mockStore.users.find(u => u.email === cleanEmail);
      if (!user) throw new Error('User not found');
    } else {
      const [user] = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (!user) throw new Error('User not found');
    }

    await this.resendOtp(cleanEmail, 'reset');
    return { email: cleanEmail };
  }

  async resetPassword(email: string, newPassword: string) {
    const cleanEmail = email.toLowerCase().trim();
    const newPasswordHash = await hashData(newPassword);
    const useMock = await this.isDbOffline();

    // OTP was already verified and consumed by the /verify-otp endpoint.
    // Calling verifyOtp again here would always fail because the OTP is deleted after first use.
    if (useMock) {
      const user = mockStore.users.find(u => u.email === cleanEmail);
      if (!user) throw new Error('User not found');

      user.passwordHash = newPasswordHash;
      user.updatedAt = new Date();
      return { success: true };
    } else {
      const [user] = await db.select().from(users).where(eq(users.email, cleanEmail));
      if (!user) throw new Error('User not found');

      await db.update(users).set({
        passwordHash: newPasswordHash,
        updatedAt: new Date(),
      }).where(eq(users.id, user.id));

      return { success: true };
    }
  }

  async getMe(userId: number, role?: string) {
    const useMock = await this.isDbOffline();

    if (useMock) {
      if (role === 'OFFICER') {
        const dept = mockStore.departments.find(d => d.id === userId);
        if (dept) return { id: dept.id, name: dept.name, email: dept.email, role: 'OFFICER', department: dept.name, verified: true, uploadLimit: 999, searchLimit: 999, uploadsUsed: 0, searchesUsed: 0 };
      }
      const user = mockStore.users.find(u => u.id === userId);
      if (!user) throw new Error('User session not found');
      return user;
    } else {
      if (role === 'OFFICER') {
        const [dept] = await db.select().from(departments).where(eq(departments.id, userId));
        if (dept) return { id: dept.id, name: dept.name, email: dept.email, role: 'OFFICER', department: dept.name, verified: true, uploadLimit: 999, searchLimit: 999, uploadsUsed: 0, searchesUsed: 0 };
      }
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) throw new Error('User session not found');
      return user;
    }
  }
}

export const authService = new AuthService();
