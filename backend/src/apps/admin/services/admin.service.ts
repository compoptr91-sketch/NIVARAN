import { db } from '../../../db/client.js';
import { users } from '../../../db/schema/users.schema.js';
import { complaints } from '../../../db/schema/complaints.schema.js';
import { departments } from '../../../db/schema/departments.schema.js';
import { eq, or, sql, desc } from 'drizzle-orm';
import { hashData } from '../../../utils/hash.util.js';
import { mockStore } from '../../../utils/mockStore.js';
import { runOfficerChatAssistant } from '../../../utils/ai.util.js';
import { ROLES } from '../../../constants/index.js';

export class AdminService {
  private async isDbOffline(): Promise<boolean> {
    try {
      await db.select({ id: users.id }).from(users).limit(1);
      return false;
    } catch (e) {
      return true;
    }
  }

  async searchUsers(query: string) {
    const useMock = await this.isDbOffline();
    const q = query.toLowerCase().trim();

    if (useMock) {
      if (!q) return mockStore.users.map(({ passwordHash: _, ...u }) => u);
      return mockStore.users
        .filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
        .map(({ passwordHash: _, ...u }) => u);
    } else {
      const keyword = `%${q}%`;
      return db.select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        verified: users.verified,
        uploadLimit: users.uploadLimit,
        searchLimit: users.searchLimit,
        uploadsUsed: users.uploadsUsed,
        searchesUsed: users.searchesUsed,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        !q ? sql`1=1` : or(
          sql`LOWER(${users.email}) LIKE ${keyword}`,
          sql`LOWER(${users.name}) LIKE ${keyword}`
        )
      )
      .orderBy(desc(users.createdAt));
    }
  }

  async updateUserLimits(targetUserId: number, uploadLimit?: number, searchLimit?: number) {
    const useMock = await this.isDbOffline();

    if (useMock) {
      const user = mockStore.users.find(u => u.id === targetUserId);
      if (!user) throw new Error('User not found');
      if (uploadLimit !== undefined) user.uploadLimit = uploadLimit;
      if (searchLimit !== undefined) user.searchLimit = searchLimit;
      user.updatedAt = new Date();
      const { passwordHash: _, ...safeUser } = user;
      return safeUser;
    } else {
      const updates: Record<string, any> = { updatedAt: new Date() };
      if (uploadLimit !== undefined) updates.uploadLimit = uploadLimit;
      if (searchLimit !== undefined) updates.searchLimit = searchLimit;

      const [updated] = await db.update(users)
        .set(updates)
        .where(eq(users.id, targetUserId))
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          uploadLimit: users.uploadLimit,
          searchLimit: users.searchLimit,
          uploadsUsed: users.uploadsUsed,
          searchesUsed: users.searchesUsed,
        });

      if (!updated) throw new Error('User not found');
      return updated;
    }
  }

  async updateUserRole(targetUserId: number, role: string, department?: string) {
    const validRoles = [ROLES.USER, ROLES.OFFICER, ROLES.ADMIN];
    if (!validRoles.includes(role as any)) throw new Error('Invalid role');

    const useMock = await this.isDbOffline();

    if (useMock) {
      const user = mockStore.users.find(u => u.id === targetUserId);
      if (!user) throw new Error('User not found');
      user.role = role;
      user.department = department || null;
      user.updatedAt = new Date();
      return { id: user.id, role: user.role, department: user.department };
    } else {
      const [updated] = await db.update(users)
        .set({ role, department: department || null, updatedAt: new Date() })
        .where(eq(users.id, targetUserId))
        .returning({ id: users.id, role: users.role, department: users.department });
      if (!updated) throw new Error('User not found');
      return updated;
    }
  }

  // Department Management
  async createDepartment(name: string, email: string, passwordHash: string) {
    const useMock = await this.isDbOffline();
    if (useMock) {
      if (mockStore.departments.some(d => d.name === name || d.email === email)) {
        throw new Error('Department with this name or email already exists');
      }
      const dept = mockStore.createDepartment({ name, email, passwordHash });
      const { passwordHash: _, ...safe } = dept;
      return safe;
    } else {
      const existing = await db.select().from(departments).where(or(eq(departments.name, name), eq(departments.email, email)));
      if (existing.length > 0) throw new Error('Department with this name or email already exists');

      const [dept] = await db.insert(departments).values({ name, email, passwordHash }).returning();
      const { passwordHash: _, ...safe } = dept;
      return safe;
    }
  }

  async getDepartments() {
    const useMock = await this.isDbOffline();
    if (useMock) {
      return mockStore.departments.map(({ passwordHash: _, ...d }) => d);
    } else {
      const depts = await db.select({
        id: departments.id,
        name: departments.name,
        email: departments.email,
        createdAt: departments.createdAt,
      }).from(departments).orderBy(desc(departments.createdAt));
      return depts;
    }
  }

  async getAnalytics() {
    const useMock = await this.isDbOffline();

    if (useMock) {
      const allComplaints = mockStore.complaints;
      const total = allComplaints.length;
      const open = allComplaints.filter(c => !['Resolved', 'Closed'].includes(c.status)).length;
      const closed = allComplaints.filter(c => c.status === 'Closed').length;
      const resolved = allComplaints.filter(c => c.status === 'Resolved').length;
      const critical = allComplaints.filter(c => c.priority === 'Critical').length;

      const categoryMap: Record<string, number> = {};
      const districtMap: Record<string, number> = {};
      const stationMap: Record<string, number> = {};

      for (const c of allComplaints) {
        categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
        districtMap[c.district] = (districtMap[c.district] || 0) + 1;
        stationMap[c.policeStation] = (stationMap[c.policeStation] || 0) + 1;
      }

      return {
        summary: { total, open, closed, resolved, critical },
        categories: Object.entries(categoryMap).map(([name, count]) => ({ name, count })),
        districts: Object.entries(districtMap).map(([name, count]) => ({ name, count })),
        stations: Object.entries(stationMap).map(([name, count]) => ({ name, count })),
      };
    } else {
      const [summary] = await db.select({
        total: sql<number>`count(*)`,
        open: sql<number>`count(*) filter (where status not in ('Resolved', 'Closed'))`,
        closed: sql<number>`count(*) filter (where status = 'Closed')`,
        resolved: sql<number>`count(*) filter (where status = 'Resolved')`,
        critical: sql<number>`count(*) filter (where priority = 'Critical')`,
      }).from(complaints);

      const categories = await db.select({
        name: complaints.category,
        count: sql<number>`count(*)`,
      })
      .from(complaints)
      .groupBy(complaints.category)
      .orderBy(desc(sql`count(*)`));

      const districts = await db.select({
        name: complaints.district,
        count: sql<number>`count(*)`,
      })
      .from(complaints)
      .groupBy(complaints.district)
      .orderBy(desc(sql`count(*)`));

      const stations = await db.select({
        name: complaints.policeStation,
        count: sql<number>`count(*)`,
      })
      .from(complaints)
      .groupBy(complaints.policeStation)
      .orderBy(desc(sql`count(*)`));

      return { summary, categories, districts, stations };
    }
  }

  async officerAssistant(userMessage: string) {
    const useMock = await this.isDbOffline();
    let context = '';

    if (useMock) {
      const allComplaints = mockStore.complaints;
      context = `Total complaints: ${allComplaints.length}. ` +
        `Open: ${allComplaints.filter(c => !['Resolved', 'Closed'].includes(c.status)).length}. ` +
        `Critical: ${allComplaints.filter(c => c.priority === 'Critical').length}. ` +
        `Categories: ${[...new Set(allComplaints.map(c => c.category))].join(', ')}.`;
    } else {
      const [stats] = await db.select({
        total: sql<number>`count(*)`,
        open: sql<number>`count(*) filter (where status not in ('Resolved','Closed'))`,
        critical: sql<number>`count(*) filter (where priority = 'Critical')`,
      }).from(complaints);

      const recentComplaints = await db.select({
        title: complaints.title,
        category: complaints.category,
        priority: complaints.priority,
        status: complaints.status,
        district: complaints.district,
      })
      .from(complaints)
      .orderBy(desc(complaints.createdAt))
      .limit(20);

      context = `System Stats: Total=${stats.total}, Open=${stats.open}, Critical=${stats.critical}. ` +
        `Recent Complaints: ${recentComplaints.map(c => `[${c.title}|${c.category}|${c.priority}|${c.district}]`).join(', ')}`;
    }

    const answer = await runOfficerChatAssistant(context, userMessage);
    return { answer };
  }
}

export const adminService = new AdminService();
