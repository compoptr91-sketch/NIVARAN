import { db } from '../../../db/client.js';
import { complaints } from '../../../db/schema/complaints.schema.js';
import { complaintEmbeddings } from '../../../db/schema/embeddings.schema.js';
import { users } from '../../../db/schema/users.schema.js';
import { eq, or, sql, desc } from 'drizzle-orm';
import { generateEmbedding } from '../../../utils/ai.util.js';
import { mockStore } from '../../../utils/mockStore.js';
import { COMPLAINT_STATUS, ROUTING_TARGETS, ROLES } from '../../../constants/index.js';
// Calculate cosine similarity between two float arrays in TypeScript for the memory fallback
const calculateCosineSimilarity = (a, b) => {
    if (a.length !== b.length)
        return 0;
    let dotProduct = 0;
    let mA = 0;
    let mB = 0;
    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        mA += a[i] * a[i];
        mB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(mA) * Math.sqrt(mB) || 1);
};
export class ComplaintsService {
    async isDbOffline() {
        try {
            await db.select({ id: users.id }).from(users).limit(1);
            return false;
        }
        catch (e) {
            return true;
        }
    }
    // Auto-routing logic based on crime categories
    getSmartRouting(category, policeStation) {
        const cat = category.toLowerCase();
        if (cat.includes('cyber') || cat.includes('fraud') || cat.includes('online')) {
            return ROUTING_TARGETS.CYBER_CELL;
        }
        if (cat.includes('women') || cat.includes('domestic') || cat.includes('harass') || cat.includes('eve')) {
            return ROUTING_TARGETS.WOMEN_HELP_DESK;
        }
        if (cat.includes('corruption') || cat.includes('bribe')) {
            return ROUTING_TARGETS.ANTI_CORRUPTION_UNIT;
        }
        return ROUTING_TARGETS.SHO; // Default route to SHO of the respective Police Station
    }
    async parseFile(userId, fileUrl, fileBuffer, mimeType, fileName) {
        const useMock = await this.isDbOffline();
        // 1. Quota Check
        let userRecord;
        if (useMock) {
            userRecord = mockStore.users.find(u => u.id === userId);
        }
        else {
            [userRecord] = await db.select().from(users).where(eq(users.id, userId));
        }
        if (!userRecord)
            throw new Error('User not found');
        if (userRecord.uploadsUsed >= userRecord.uploadLimit) {
            throw new Error('LIMIT_EXCEEDED: Upload limit reached. Contact an administrator to increase your limit.');
        }
        // 2. Parse file using AI
        const { parseComplaintFile } = await import('../../../utils/ai.util.js');
        const parsedData = await parseComplaintFile(fileBuffer, mimeType, fileName);
        // 3. Deduct limit only on SUCCESSFUL parse
        if (useMock) {
            userRecord.uploadsUsed += 1;
            userRecord.updatedAt = new Date();
        }
        else {
            await db.update(users).set({
                uploadsUsed: userRecord.uploadsUsed + 1,
                updatedAt: new Date()
            }).where(eq(users.id, userId));
        }
        return {
            draft: parsedData,
            parsedDraft: parsedData,
            evidenceUrl: fileUrl,
            uploadsUsed: userRecord.uploadsUsed + 1,
            uploadLimit: userRecord.uploadLimit,
        };
    }
    async createComplaint(userId, data) {
        const useMock = await this.isDbOffline();
        // Generate AI Embedding over description and IPC sections combined
        const textToEmbed = `${data.description} ${data.ipcSections.join(' ')}`;
        const embedding = await generateEmbedding(textToEmbed);
        // Smart Routing assignment
        const assignedTo = this.getSmartRouting(data.category, data.policeStation);
        // Duplicate Complaint Check
        let duplicateClusterId = null;
        const similarityThreshold = 0.85;
        if (useMock) {
            for (const comp of mockStore.complaints) {
                const compEmb = mockStore.embeddings.find(e => e.complaintId === comp.id);
                if (compEmb) {
                    const sim = calculateCosineSimilarity(embedding, compEmb.embedding);
                    if (sim >= similarityThreshold) {
                        // Found a duplicate: link to its cluster or create one
                        duplicateClusterId = comp.duplicateClusterId || comp.id;
                        break;
                    }
                }
            }
            const newComplaint = mockStore.createComplaint({
                userId,
                title: data.title,
                complainantName: data.complainantName,
                complainantMobile: data.complainantMobile,
                complainantAddress: data.complainantAddress,
                incidentDate: data.incidentDate,
                incidentTime: data.incidentTime,
                district: data.district,
                policeStation: data.policeStation,
                location: data.location,
                accusedName: data.accusedName,
                accusedDescription: data.accusedDescription,
                accusedContact: data.accusedContact || null,
                description: data.description,
                evidenceUrls: data.evidenceUrls,
                ipcSections: data.ipcSections,
                status: COMPLAINT_STATUS.AI_PROCESSED,
                assignedTo,
                category: data.category,
                categoryConfidence: data.categoryConfidence,
                priority: data.priority,
                sentimentScore: data.sentimentScore,
                duplicateClusterId,
            });
            mockStore.createEmbedding(newComplaint.id, embedding);
            return newComplaint;
        }
        else {
            // DB check duplicates using pgvector distance (1 - similarity < 0.15)
            // distance <=> returns cosine distance.
            // Drizzle helper to select similarity
            const existingEmbeddings = await db.select({
                complaintId: complaintEmbeddings.complaintId,
                distance: sql `${complaintEmbeddings.embedding} <=> ${sql.raw(`'[${embedding.join(',')}]'`)}`
            })
                .from(complaintEmbeddings)
                .orderBy(sql `embedding <=> ${sql.raw(`'[${embedding.join(',')}]'`)}`)
                .limit(1);
            if (existingEmbeddings.length > 0 && existingEmbeddings[0].distance < (1 - similarityThreshold)) {
                // Find duplicate complaint to copy cluster ID
                const [dupComplaint] = await db.select({
                    id: complaints.id,
                    duplicateClusterId: complaints.duplicateClusterId
                })
                    .from(complaints)
                    .where(eq(complaints.id, existingEmbeddings[0].complaintId));
                if (dupComplaint) {
                    duplicateClusterId = dupComplaint.duplicateClusterId || dupComplaint.id;
                }
            }
            const [newComplaint] = await db.insert(complaints).values({
                userId,
                title: data.title,
                complainantName: data.complainantName,
                complainantMobile: data.complainantMobile,
                complainantAddress: data.complainantAddress,
                incidentDate: data.incidentDate,
                incidentTime: data.incidentTime,
                district: data.district,
                policeStation: data.policeStation,
                location: data.location,
                accusedName: data.accusedName,
                accusedDescription: data.accusedDescription,
                accusedContact: data.accusedContact || null,
                description: data.description,
                evidenceUrls: data.evidenceUrls,
                ipcSections: data.ipcSections,
                status: COMPLAINT_STATUS.AI_PROCESSED,
                assignedTo,
                category: data.category,
                categoryConfidence: data.categoryConfidence,
                priority: data.priority,
                sentimentScore: data.sentimentScore,
                duplicateClusterId,
            }).returning();
            // Store embedding in DB
            await db.insert(complaintEmbeddings).values({
                complaintId: newComplaint.id,
                embedding: embedding,
            });
            return newComplaint;
        }
    }
    async getComplaints(userId, role) {
        const useMock = await this.isDbOffline();
        if (useMock) {
            if (role === ROLES.ADMIN) {
                return mockStore.complaints;
            }
            if (role === ROLES.OFFICER) {
                // Return complaints assigned to police departments
                return mockStore.complaints.filter(c => c.assignedTo !== null);
            }
            // Citizen: view own complaints
            return mockStore.complaints.filter(c => c.userId === userId);
        }
        else {
            if (role === ROLES.ADMIN) {
                return db.select().from(complaints).orderBy(desc(complaints.createdAt));
            }
            if (role === ROLES.OFFICER) {
                return db.select().from(complaints).orderBy(desc(complaints.createdAt));
            }
            return db.select().from(complaints).where(eq(complaints.userId, userId)).orderBy(desc(complaints.createdAt));
        }
    }
    async getComplaintById(complaintId) {
        const useMock = await this.isDbOffline();
        if (useMock) {
            const comp = mockStore.complaints.find(c => c.id === complaintId);
            if (!comp)
                throw new Error('Complaint not found');
            return comp;
        }
        else {
            const [comp] = await db.select().from(complaints).where(eq(complaints.id, complaintId));
            if (!comp)
                throw new Error('Complaint not found');
            return comp;
        }
    }
    async updateComplaint(userId, role, complaintId, data) {
        const useMock = await this.isDbOffline();
        let oldComplaint;
        if (useMock) {
            oldComplaint = mockStore.complaints.find(c => c.id === complaintId);
        }
        else {
            [oldComplaint] = await db.select().from(complaints).where(eq(complaints.id, complaintId));
        }
        if (!oldComplaint)
            throw new Error('Complaint not found');
        // Security: Only owner or officer/admin can edit
        if (role === ROLES.USER && oldComplaint.userId !== userId) {
            throw new Error('Unauthorized modifications');
        }
        // If description or ipcSections is modified, regenerate embeddings
        const needsEmbeddingRebuild = (data.description && data.description !== oldComplaint.description) ||
            (data.ipcSections && JSON.stringify(data.ipcSections) !== JSON.stringify(oldComplaint.ipcSections));
        let updatedEmbedding = null;
        if (needsEmbeddingRebuild) {
            const desc = data.description || oldComplaint.description;
            const ipcs = data.ipcSections || oldComplaint.ipcSections;
            updatedEmbedding = await generateEmbedding(`${desc} ${ipcs.join(' ')}`);
        }
        if (useMock) {
            const index = mockStore.complaints.findIndex(c => c.id === complaintId);
            const updated = {
                ...oldComplaint,
                ...data,
                updatedAt: new Date(),
            };
            mockStore.complaints[index] = updated;
            if (updatedEmbedding) {
                const embIndex = mockStore.embeddings.findIndex(e => e.complaintId === complaintId);
                if (embIndex !== -1) {
                    mockStore.embeddings[embIndex].embedding = updatedEmbedding;
                }
                else {
                    mockStore.createEmbedding(complaintId, updatedEmbedding);
                }
            }
            return updated;
        }
        else {
            const [updated] = await db.update(complaints)
                .set({
                ...data,
                updatedAt: new Date(),
            })
                .where(eq(complaints.id, complaintId))
                .returning();
            if (updatedEmbedding) {
                // Update DB embedding
                await db.delete(complaintEmbeddings).where(eq(complaintEmbeddings.complaintId, complaintId));
                await db.insert(complaintEmbeddings).values({
                    complaintId,
                    embedding: updatedEmbedding,
                });
            }
            return updated;
        }
    }
    async deleteComplaint(userId, role, complaintId) {
        const useMock = await this.isDbOffline();
        let comp;
        if (useMock) {
            comp = mockStore.complaints.find(c => c.id === complaintId);
        }
        else {
            [comp] = await db.select().from(complaints).where(eq(complaints.id, complaintId));
        }
        if (!comp)
            throw new Error('Complaint not found');
        // Security: Only owner or admin can delete
        if (role === ROLES.USER && comp.userId !== userId) {
            throw new Error('Unauthorized deletion');
        }
        if (useMock) {
            mockStore.complaints = mockStore.complaints.filter(c => c.id !== complaintId);
            mockStore.embeddings = mockStore.embeddings.filter(e => e.complaintId !== complaintId);
            return { success: true };
        }
        else {
            await db.delete(complaints).where(eq(complaints.id, complaintId));
            return { success: true };
        }
    }
    async searchComplaints(userId, query, useAi) {
        const useMock = await this.isDbOffline();
        // Check user limits
        let userRecord;
        if (useMock) {
            userRecord = mockStore.users.find(u => u.id === userId);
        }
        else {
            [userRecord] = await db.select().from(users).where(eq(users.id, userId));
        }
        if (!userRecord)
            throw new Error('User not found');
        if (!useAi) {
            // Keyword search (Free)
            const keyword = `%${query.toLowerCase().trim()}%`;
            if (useMock) {
                return mockStore.complaints.filter(c => c.title.toLowerCase().includes(query.toLowerCase()) ||
                    c.description.toLowerCase().includes(query.toLowerCase()));
            }
            else {
                return db.select()
                    .from(complaints)
                    .where(or(sql `LOWER(${complaints.title}) LIKE ${keyword}`, sql `LOWER(${complaints.description}) LIKE ${keyword}`))
                    .orderBy(desc(complaints.createdAt));
            }
        }
        else {
            // Semantic AI Search (Consumes Search Limit)
            if (userRecord.searchesUsed >= userRecord.searchLimit) {
                throw new Error('LIMIT_EXCEEDED: AI search limit reached. Contact an administrator to increase your search quota.');
            }
            // Generate search query embedding
            const queryVector = await generateEmbedding(query);
            // Deduct limit
            if (useMock) {
                userRecord.searchesUsed += 1;
                userRecord.updatedAt = new Date();
            }
            else {
                await db.update(users).set({
                    searchesUsed: userRecord.searchesUsed + 1,
                    updatedAt: new Date()
                }).where(eq(users.id, userId));
            }
            if (useMock) {
                const scores = mockStore.complaints.map(c => {
                    const compEmb = mockStore.embeddings.find(e => e.complaintId === c.id);
                    const similarity = compEmb ? calculateCosineSimilarity(queryVector, compEmb.embedding) : 0;
                    return { complaint: c, similarity };
                });
                // Filter and sort by highest similarity
                return scores
                    .filter(s => s.similarity > 0.1) // Return all scoring above basic threshold
                    .sort((a, b) => b.similarity - a.similarity)
                    .map(s => s.complaint);
            }
            else {
                // Query Drizzle using similarity operators
                const results = await db.select({
                    complaint: complaints,
                    similarity: sql `1 - (${complaintEmbeddings.embedding} <=> ${sql.raw(`'[${queryVector.join(',')}]'`)})::float`
                })
                    .from(complaintEmbeddings)
                    .innerJoin(complaints, eq(complaints.id, complaintEmbeddings.complaintId))
                    .orderBy(sql `${complaintEmbeddings.embedding} <=> ${sql.raw(`'[${queryVector.join(',')}]'`)}`)
                    .limit(20);
                return results.map(r => r.complaint);
            }
        }
    }
}
export const complaintsService = new ComplaintsService();
