import OpenAI from 'openai';
import { config } from '../config/env.js';
let openai = null;
const isDummyOpenAI = config.OPENAI_API_KEY.includes('dummy') || !config.OPENAI_API_KEY;
if (!isDummyOpenAI) {
    try {
        openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });
    }
    catch (error) {
        console.warn('⚠️ OpenAI client failed to initialize. Using mock responses.');
    }
}
// Smart Mock AI parser that tailors responses based on input keywords
const generateSmartMockComplaint = (inputText) => {
    const text = inputText.toLowerCase();
    let category = 'Theft';
    let title = 'Theft Case';
    let priority = 'Medium';
    let sentimentScore = -0.4;
    let description = inputText || 'My wallet and smartphone were stolen from my backpack while traveling in the crowded metro near Noida Sector 18.';
    let ipcSections = ['IPC 379'];
    let accusedName = 'Unknown Suspect';
    let accusedDescription = 'A young male, approx 25 years old, wearing a black cap.';
    if (text.includes('cyber') || text.includes('online') || text.includes('scam') || text.includes('upi') || text.includes('bank') || text.includes('otp')) {
        category = 'Cyber Crime';
        title = 'Cyber Fraud';
        ipcSections = ['IPC 420', 'IPC 406'];
        description = inputText || 'I received a call from someone claiming to be a bank officer. They asked for my OTP and subsequently withdrew Rs. 50,000 from my account.';
    }
    else if (text.includes('woman') || text.includes('girl') || text.includes('harass') || text.includes('eve') || text.includes('abuse') || text.includes('stalk')) {
        category = 'Women Safety';
        title = 'Harassment';
        priority = 'High';
        sentimentScore = -0.8;
        ipcSections = ['IPC 354', 'IPC 509'];
        description = inputText || 'A group of boys followed me and passed inappropriate remarks while I was returning home from office.';
    }
    else if (text.includes('kill') || text.includes('murder') || text.includes('stab') || text.includes('weapon') || text.includes('assault') || text.includes('blood')) {
        category = 'Public Disturbance';
        title = 'Assault Case';
        priority = 'Critical';
        sentimentScore = -0.95;
        ipcSections = ['IPC 307', 'IPC 324'];
        description = inputText || 'An altercation broke out at our neighborhood street, where the suspect assaulted my brother with a sharp object.';
    }
    else if (text.includes('bribe') || text.includes('corrupt') || text.includes('police') || text.includes('officer')) {
        category = 'Corruption';
        title = 'Bribe Demand';
        priority = 'High';
        ipcSections = ['IPC 384'];
    }
    else if (text.includes('accident') || text.includes('road') || text.includes('car') || text.includes('traffic')) {
        category = 'Traffic';
        title = 'Road Accident';
        ipcSections = ['IPC 279', 'IPC 337'];
    }
    // Ensure title is <= 12 characters (per prompt rules)
    if (title.length > 12) {
        title = title.substring(0, 12);
    }
    return {
        complainantName: 'Rajesh Kumar Singh',
        complainantMobile: '9876543210',
        complainantAddress: 'H.No 120, Sector 15, Noida, UP',
        incidentDate: new Date().toISOString().split('T')[0],
        incidentTime: '18:45',
        district: 'Gautam Buddha Nagar',
        policeStation: 'Sector 20 Noida',
        location: 'Sector 15 Main Market',
        accusedName,
        accusedDescription,
        accusedContact: '9988776655',
        description,
        ipcSections,
        title,
        category,
        categoryConfidence: 0.92,
        priority,
        sentimentScore,
    };
};
export const parseComplaintFile = async (fileBuffer, mimeType, fileName) => {
    // If in mock mode
    if (isDummyOpenAI || !openai) {
        console.log('🤖 [AI MOCK] Simulating file parsing using local heuristics.');
        // Extract readable text from buffer as fallback if it's text-based
        let inputHint = fileName;
        if (mimeType.startsWith('text/')) {
            inputHint = fileBuffer.toString('utf-8');
        }
        return new Promise((resolve) => {
            setTimeout(() => resolve(generateSmartMockComplaint(inputHint)), 1500);
        });
    }
    try {
        const base64Data = fileBuffer.toString('base64');
        const systemPrompt = `You are an expert AI grievance and FIR officer for Uttar Pradesh Police.
Parse the uploaded complaint (which could be an image, scanned PDF, or text file).
Extract all necessary fields and output a JSON object in this exact schema:
{
  "complainantName": string,
  "complainantMobile": string,
  "complainantAddress": string,
  "incidentDate": string (YYYY-MM-DD),
  "incidentTime": string (HH:MM),
  "district": string,
  "policeStation": string,
  "location": string,
  "accusedName": string,
  "accusedDescription": string,
  "accusedContact": string,
  "description": string,
  "ipcSections": string[] (Array of suggested IPC sections, e.g. ["IPC 379"]),
  "title": string (Action-oriented phrase summary, maximum 12 characters!),
  "category": string (Must be one of: "Women Safety", "Cyber Crime", "Theft", "Fraud", "Traffic", "Property Dispute", "Missing Person", "Corruption", "Domestic Violence", "Public Disturbance", "Drug Related", "Child Protection", "Others"),
  "categoryConfidence": number (0.0 to 1.0),
  "priority": string (Must be one of: "Critical", "High", "Medium", "Low"),
  "sentimentScore": number (-1.0 to 1.0 where negative is highly frustrated/urgent)
}

Strictly output only raw JSON without code blocks or extra explanations. Verify title length is <= 12 characters.`;
        let responseText = '';
        // If file is an image, we can call Responses API or Chat Completions with image.
        if (mimeType.startsWith('image/')) {
            try {
                const response = await openai.responses.create({
                    model: 'gpt-5.4-mini',
                    input: [
                        {
                            role: 'user',
                            content: [
                                { type: 'input_text', text: systemPrompt },
                                { type: 'input_image', image_url: `data:${mimeType};base64,${base64Data}` }
                            ]
                        }
                    ]
                });
                responseText = response.output_text;
            }
            catch (err) {
                console.warn('⚠️ responses.create failed or unsupported. Trying standard chat completion...');
                // Standard chat completion fallback
                const chatResponse = await openai.chat.completions.create({
                    model: 'gpt-4o-mini', // Fallback model if gpt-5.4-mini fails
                    response_format: { type: 'json_object' },
                    messages: [
                        {
                            role: 'user',
                            content: [
                                { type: 'text', text: systemPrompt },
                                {
                                    type: 'image_url',
                                    image_url: { url: `data:${mimeType};base64,${base64Data}` }
                                }
                            ]
                        }
                    ]
                });
                responseText = chatResponse.choices[0].message.content || '{}';
            }
        }
        else {
            // PDF or audio or text file: convert buffer to text content
            const fileText = fileBuffer.toString('utf-8').substring(0, 4000);
            const chatResponse = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                response_format: { type: 'json_object' },
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `Analyze this file content:\n\n${fileText}` }
                ]
            });
            responseText = chatResponse.choices[0].message.content || '{}';
        }
        const data = JSON.parse(responseText.trim());
        // Ensure title is <= 12 characters
        if (data.title && data.title.length > 12) {
            data.title = data.title.substring(0, 12);
        }
        return data;
    }
    catch (error) {
        console.error('❌ OpenAI Parsing failed, returning smart mock fallback:', error);
        return generateSmartMockComplaint(fileName);
    }
};
export const generateEmbedding = async (text) => {
    if (isDummyOpenAI || !openai) {
        // Generate deterministic 1536-dimensional mock embedding based on character codes
        const vector = new Array(1536).fill(0).map((_, i) => {
            const code = text.charCodeAt(i % text.length) || 1;
            return (Math.sin(code + i) * 0.1);
        });
        // Normalize vector
        const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
        return vector.map(v => v / (magnitude || 1));
    }
    try {
        const embeddingResponse = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: text.replace(/\n/g, ' '),
        });
        return embeddingResponse.data[0].embedding;
    }
    catch (error) {
        console.error('❌ OpenAI embedding generation failed, returning mock vector:', error);
        const vector = new Array(1536).fill(0).map((_, i) => Math.sin(i) * 0.05);
        return vector;
    }
};
export const runOfficerChatAssistant = async (context, userMessage) => {
    if (isDummyOpenAI || !openai) {
        const mockResponses = [
            "Based on current caseloads, Cyber Cell holds 45% of pending grievances, mostly linked to UPI scams. Sector 20 PS has the highest volume.",
            "The average resolution time for Women Safety complaints is currently 2.4 days, well within the target threshold of 3 days.",
            "I see a 12% rise in Property Dispute complaints in the Gautam Buddha Nagar district over the last month.",
            "Officer workload is distributed. SHO Sector 20 is handling 15 active cases, while anti-corruption unit has 3 active investigations."
        ];
        return mockResponses[Math.floor(Math.random() * mockResponses.length)] + " [AI Mock Assistant Response]";
    }
    try {
        const chatResponse = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: `You are an executive RAG assistant for senior UP Police officers in the NIVARAN platform.
Here is the retrieved context regarding complaints, performance, and workloads:
${context}

Provide a precise, data-driven answer based on this context. Be concise and professional. Do not invent any numbers not present in the context.`
                },
                { role: 'user', content: userMessage }
            ]
        });
        return chatResponse.choices[0].message.content || 'No answer generated.';
    }
    catch (error) {
        console.error('❌ Officer assistant chat failed:', error);
        return 'Failed to execute officer assistant prompt due to AI connection issues.';
    }
};
