import { DEFAULT_LIMITS } from '../constants/index.js';
// In-Memory Data Store
class InMemoryStore {
    users = [];
    otps = [];
    complaints = [];
    embeddings = [];
    userCounter = 1;
    otpCounter = 1;
    complaintCounter = 1;
    embeddingCounter = 1;
    constructor() {
        // Add a default admin user for convenience: admin@nivaran.gov.in / admin123
        // bcrypt hash of admin123 is: $2b$12$T3855p/R3C/Ue11eL1e61O1.5s5v0T89P/Zl1O6.1g1a1.1.1.1.1 (we can compare with bcrypt)
        // We'll insert it dynamically or let signup create it.
    }
    // Users helpers
    createUser(data) {
        const user = {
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
    createOtp(data) {
        const otp = {
            ...data,
            id: this.otpCounter++,
            createdAt: new Date(),
        };
        this.otps.push(otp);
        return otp;
    }
    // Complaints helpers
    createComplaint(data) {
        const complaint = {
            ...data,
            id: this.complaintCounter++,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.complaints.push(complaint);
        return complaint;
    }
    // Embeddings helpers
    createEmbedding(complaintId, embedding) {
        const emb = {
            id: this.embeddingCounter++,
            complaintId,
            embedding,
            createdAt: new Date(),
        };
        this.embeddings.push(emb);
        return emb;
    }
}
export const mockStore = new InMemoryStore();
