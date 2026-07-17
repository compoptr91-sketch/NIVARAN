import { DEFAULT_LIMITS } from '../constants/index.js';

export interface MockUser {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  department: string | null;
  verified: boolean;
  uploadLimit: number;
  searchLimit: number;
  uploadsUsed: number;
  searchesUsed: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockOtp {
  id: number;
  userId: number;
  otpHash: string;
  purpose: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface MockComplaint {
  id: number;
  userId: number | null;
  title: string;
  complainantName: string;
  complainantMobile: string;
  complainantAddress: string;
  incidentDate: string;
  incidentTime: string;
  district: string;
  policeStation: string;
  location: string;
  accusedName: string;
  accusedDescription: string;
  accusedContact: string | null;
  description: string;
  evidenceUrls: string[];
  ipcSections: string[];
  status: string;
  assignedTo: string | null;
  category: string;
  categoryConfidence: number;
  priority: string;
  sentimentScore: number;
  duplicateClusterId: number | null;
  // Department report fields
  departmentReport: string | null;
  departmentFileUrls: string[];
  resolvedAt: Date | null;
  reopenedAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockEmbedding {
  id: number;
  complaintId: number;
  embedding: number[];
  createdAt: Date;
}

// In-Memory Data Store
class InMemoryStore {
  public users: MockUser[] = [];
  public otps: MockOtp[] = [];
  public complaints: MockComplaint[] = [];
  public embeddings: MockEmbedding[] = [];
  public departments: MockDepartment[] = [];

  private userCounter = 1;
  private otpCounter = 1;
  private complaintCounter = 1;
  private embeddingCounter = 1;
  private departmentCounter = 1;

  constructor() {
    // Default users seeded via signup flow
  }

  // Users helpers
  createUser(data: Omit<MockUser, 'id' | 'createdAt' | 'updatedAt' | 'uploadLimit' | 'searchLimit' | 'uploadsUsed' | 'searchesUsed'>): MockUser {
    const user: MockUser = {
      ...data,
      id: this.userCounter++,
      uploadLimit: DEFAULT_LIMITS.UPLOAD_LIMIT,
      searchLimit: DEFAULT_LIMITS.SEARCH_LIMIT,
      uploadsUsed: 0,
      searchesUsed: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  // OTP helpers
  createOtp(data: Omit<MockOtp, 'id' | 'createdAt'>): MockOtp {
    const otp: MockOtp = {
      ...data,
      id: this.otpCounter++,
      createdAt: new Date(),
    };
    this.otps.push(otp);
    return otp;
  }

  // Complaints helpers
  createComplaint(data: Omit<MockComplaint, 'id' | 'createdAt' | 'updatedAt'>): MockComplaint {
    const complaint: MockComplaint = {
      ...data,
      id: this.complaintCounter++,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.complaints.push(complaint);
    return complaint;
  }

  // Embeddings helpers
  createEmbedding(complaintId: number, embedding: number[]): MockEmbedding {
    const emb: MockEmbedding = {
      id: this.embeddingCounter++,
      complaintId,
      embedding,
      createdAt: new Date(),
    };
    this.embeddings.push(emb);
    return emb;
  }

  // Department helpers
  createDepartment(data: Omit<MockDepartment, 'id' | 'createdAt'>): MockDepartment {
    const dept: MockDepartment = {
      ...data,
      id: this.departmentCounter++,
      createdAt: new Date(),
    };
    this.departments.push(dept);
    return dept;
  }
}

export interface MockDepartment {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export const mockStore = new InMemoryStore();
