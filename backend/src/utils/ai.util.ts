import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/env.js';

// Current Anthropic model IDs (updated June 2026)
const MODEL_FAST  = 'claude-haiku-4-5';   // Fast & cost-effective — used for parsing
const MODEL_SMART = 'claude-sonnet-4-6';  // Balanced — used for officer chat assistant

let anthropic: Anthropic | null = null;
const isDummyAI = config.ANTHROPIC_API_KEY.includes('dummy') || !config.ANTHROPIC_API_KEY;

if (!isDummyAI) {
  try {
    anthropic = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY });
    console.log('✅ Anthropic Claude client initialized.');
  } catch (error) {
    console.warn('⚠️ Anthropic client failed to initialize. Using mock responses.');
  }
}

export interface ParsedComplaintDraft {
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
  accusedContact: string;
  description: string;
  ipcSections: string[];
  title: string;
  category: string;
  categoryConfidence: number;
  priority: string;
  sentimentScore: number;
}

// IPC ↔ BNS mapping table (IPC section number → BNS section number)
// Bhartiya Nyaya Sanhita (BNS) replaced IPC with effect from 1 July 2024.
const IPC_TO_BNS_MAP: Record<string, string> = {
  '302': '101',  // Murder
  '304': '105',  // Culpable homicide not amounting to murder
  '307': '109',  // Attempt to murder
  '309': '226',  // Attempt to commit suicide
  '312': '88',   // Causing miscarriage
  '324': '118',  // Voluntarily causing hurt by dangerous weapons
  '325': '117',  // Grievous hurt
  '326': '118',  // Grievous hurt by dangerous weapons
  '354': '74',   // Assault or criminal force on woman
  '375': '63',   // Rape
  '376': '64',   // Punishment for rape
  '377': '377',  // Unnatural offences (retained)
  '379': '303',  // Theft
  '380': '305',  // Theft in dwelling house
  '381': '306',  // Theft by clerk or servant
  '382': '304',  // Theft after preparation for hurt
  '384': '308',  // Extortion
  '392': '309',  // Robbery
  '395': '310',  // Dacoity
  '406': '316',  // Criminal breach of trust
  '408': '318',  // Criminal breach of trust by carrier
  '420': '318',  // Cheating and dishonestly inducing delivery
  '427': '324',  // Mischief causing damage
  '447': '329',  // Criminal trespass
  '448': '330',  // House-trespass
  '468': '336',  // Forgery for purpose of cheating
  '471': '338',  // Using as genuine a forged document
  '498A': '85',  // Cruelty by husband or relatives
  '504': '352',  // Intentional insult
  '506': '351',  // Criminal intimidation
  '509': '79',   // Word/gesture intended to insult modesty of woman
  '279': '281',  // Rash driving on public way
  '337': '125',  // Causing hurt by act endangering life
  '338': '126',  // Causing grievous hurt by act endangering life
};

/**
 * Post-process the AI-parsed sections based on incident date.
 * If incident date >= 2024-07-01, use BNS labels.
 * If incident date < 2024-07-01, use IPC labels.
 */
const applyLegalSectionEra = (sections: string[], incidentDate: string): string[] => {
  const BNS_CUTOFF = new Date('2024-07-01');
  let incidentDateTime: Date | null = null;

  try {
    if (incidentDate) {
      incidentDateTime = new Date(incidentDate);
    }
  } catch {
    incidentDateTime = null;
  }

  const useBNS = incidentDateTime !== null && !isNaN(incidentDateTime.getTime()) && incidentDateTime >= BNS_CUTOFF;

  return sections.map(section => {
    // Normalize: strip prefix and spaces, e.g. "IPC 379" → "379", "BNS 303" → "303"
    const raw = section.replace(/^(IPC|BNS|Section|Sec\.?)\s*/i, '').trim();
    
    if (useBNS) {
      // Incident after BNS cutoff — use BNS numbering
      const bnsNum = IPC_TO_BNS_MAP[raw];
      if (bnsNum) {
        return `BNS ${bnsNum}`;
      }
      // If already labeled as BNS or unknown, keep as-is with BNS prefix
      return section.toUpperCase().startsWith('BNS') ? section : `BNS ${raw}`;
    } else {
      // Incident before BNS cutoff — use IPC numbering
      // If it was already BNS-labeled, try reverse lookup
      if (section.toUpperCase().startsWith('BNS')) {
        const ipcNum = Object.entries(IPC_TO_BNS_MAP).find(([, bns]) => bns === raw)?.[0];
        return ipcNum ? `IPC ${ipcNum}` : `IPC ${raw}`;
      }
      return `IPC ${raw}`;
    }
  });
};

// Smart Mock AI parser that tailors responses based on input keywords
const generateSmartMockComplaint = (inputText: string): ParsedComplaintDraft => {
  const text = inputText.toLowerCase();
  
  let category = 'Theft';
  let title = 'Theft Case';
  let priority = 'Medium';
  let sentimentScore = -0.4;
  let description = inputText || 'My wallet and smartphone were stolen from my backpack while traveling in the crowded metro near Noida Sector 18.';
  // Use BNS by default since we are after July 2024; applyLegalSectionEra will finalize based on actual incidentDate
  let rawSections = ['303'];  // Theft
  let accusedName = 'Unknown Suspect';
  let accusedDescription = 'A young male, approx 25 years old, wearing a black cap.';
  const incidentDate = new Date().toISOString().split('T')[0]; // today

  if (text.includes('cyber') || text.includes('online') || text.includes('scam') || text.includes('upi') || text.includes('bank') || text.includes('otp')) {
    category = 'Cyber Crime';
    title = 'Cyber Fraud';
    rawSections = ['318', '316'];
    description = inputText || 'I received a call from someone claiming to be a bank officer. They asked for my OTP and subsequently withdrew Rs. 50,000 from my account.';
  } else if (text.includes('woman') || text.includes('girl') || text.includes('harass') || text.includes('eve') || text.includes('abuse') || text.includes('stalk')) {
    category = 'Women Safety';
    title = 'Harassment';
    priority = 'High';
    sentimentScore = -0.8;
    rawSections = ['74', '79'];
    description = inputText || 'A group of boys followed me and passed inappropriate remarks while I was returning home from office.';
  } else if (text.includes('kill') || text.includes('murder') || text.includes('stab') || text.includes('weapon') || text.includes('assault') || text.includes('blood')) {
    category = 'Public Disturbance';
    title = 'Assault Case';
    priority = 'Critical';
    sentimentScore = -0.95;
    rawSections = ['109', '118'];
    description = inputText || 'An altercation broke out at our neighborhood street, where the suspect assaulted my brother with a sharp object.';
  } else if (text.includes('bribe') || text.includes('corrupt') || text.includes('police') || text.includes('officer')) {
    category = 'Corruption';
    title = 'Bribe Demand';
    priority = 'High';
    rawSections = ['308'];
  } else if (text.includes('accident') || text.includes('road') || text.includes('car') || text.includes('traffic')) {
    category = 'Traffic';
    title = 'Road Accident';
    rawSections = ['281', '125'];
  }

  // Ensure title is <= 12 characters (per prompt rules)
  if (title.length > 12) {
    title = title.substring(0, 12);
  }

  // Apply era-based labeling (today's date → BNS)
  const ipcSections = applyLegalSectionEra(rawSections, incidentDate);

  return {
    complainantName: 'Rajesh Kumar Singh',
    complainantMobile: '9876543210',
    complainantAddress: 'H.No 120, Sector 15, Noida, UP',
    incidentDate,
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

const COMPLAINT_SYSTEM_PROMPT = `You are an expert AI grievance and FIR officer for Uttar Pradesh Police.
Parse the uploaded complaint document (image, scanned PDF, audio transcript, or plain text).

Your task is to extract EVERY detail that can be found in the document and return a COMPLETE JSON object.
Do NOT leave any field empty if the information is present anywhere in the document.
If a field is genuinely not mentioned, use an empty string "" or empty array [].

IMPORTANT — Legal Sections Rule:
- If the incidentDate is on or after 2024-07-01 (1st July 2024): suggest sections under the Bharatiya Nyaya Sanhita (BNS), format as "BNS <section>" e.g. "BNS 303"
- If the incidentDate is before 2024-07-01: suggest sections under the Indian Penal Code (IPC), format as "IPC <section>" e.g. "IPC 379"
- Always provide at least 1 applicable legal section. Provide multiple if relevant.

Output schema (strictly follow this JSON structure):
{
  "complainantName": string (full name of the person filing the complaint),
  "complainantMobile": string (10-digit mobile number, digits only),
  "complainantAddress": string (full postal address of complainant),
  "incidentDate": string (YYYY-MM-DD format — the date the incident occurred),
  "incidentTime": string (HH:MM 24-hour format — time the incident occurred),
  "district": string (UP district name where incident occurred),
  "policeStation": string (name of the relevant police station / thana),
  "location": string (specific landmark or street address of incident),
  "accusedName": string (name of accused/suspect, or "Unknown" if not mentioned),
  "accusedDescription": string (physical description, vehicle, clothing of accused),
  "accusedContact": string (mobile/address of accused if available, else ""),
  "description": string (full detailed narrative of the incident in 3-5 sentences),
  "ipcSections": string[] (applicable legal sections based on date rule above, e.g. ["BNS 303"] or ["IPC 379"]),
  "title": string (action-oriented summary, STRICTLY maximum 12 characters, e.g. "Theft Case"),
  "category": string (MUST be exactly one of: "Women Safety", "Cyber Crime", "Theft", "Fraud", "Traffic", "Property Dispute", "Missing Person", "Corruption", "Domestic Violence", "Public Disturbance", "Drug Related", "Child Protection", "Others"),
  "categoryConfidence": number (0.0 to 1.0 — your confidence in the category),
  "priority": string (MUST be exactly one of: "Critical", "High", "Medium", "Low"),
  "sentimentScore": number (-1.0 to 1.0 — negative means urgent/distressed/angry)
}

Strictly output ONLY raw JSON. No markdown code fences, no extra text. Verify title is <= 12 characters.`;

export const parseComplaintFile = async (
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<ParsedComplaintDraft> => {
  // If in mock mode
  if (isDummyAI || !anthropic) {
    console.log('🤖 [AI MOCK] Simulating file parsing using local heuristics.');
    let inputHint = fileName;
    if (mimeType.startsWith('text/')) {
      inputHint = fileBuffer.toString('utf-8');
    }
    return new Promise((resolve) => {
      setTimeout(() => resolve(generateSmartMockComplaint(inputHint)), 1500);
    });
  }

  try {
    let responseText = '';

    if (mimeType.startsWith('image/')) {
      // Claude vision: send image as base64
      const base64Data = fileBuffer.toString('base64');
      const mediaType = mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';

      const response = await anthropic.messages.create({
        model: MODEL_FAST,
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Data,
                },
              },
              {
                type: 'text',
                text: COMPLAINT_SYSTEM_PROMPT,
              },
            ],
          },
        ],
      });

      responseText = response.content[0].type === 'text' ? response.content[0].text : '{}';
    } else {
      // PDF or text file: send content as text
      const fileText = fileBuffer.toString('utf-8').substring(0, 4000);

      const response = await anthropic.messages.create({
        model: MODEL_FAST,
        max_tokens: 2048,
        system: COMPLAINT_SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: `Analyze this file content:\n\n${fileText}`,
          },
        ],
      });

      responseText = response.content[0].type === 'text' ? response.content[0].text : '{}';
    }

    // Strip any accidental markdown code fences Claude might add
    responseText = responseText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

    const data = JSON.parse(responseText);

    // Ensure title is <= 12 characters
    if (data.title && data.title.length > 12) {
      data.title = data.title.substring(0, 12);
    }

    // Enforce era-based legal section labeling (IPC vs BNS) based on incidentDate
    if (Array.isArray(data.ipcSections) && data.incidentDate) {
      data.ipcSections = applyLegalSectionEra(data.ipcSections, data.incidentDate);
    }

    return data as ParsedComplaintDraft;
  } catch (error) {
    console.error('❌ Claude parsing failed, returning smart mock fallback:', error);
    return generateSmartMockComplaint(fileName);
  }
};

export const generateEmbedding = async (text: string): Promise<number[]> => {
  // Claude does not have a native embeddings API.
  // We use a deterministic 1536-dimensional embedding based on character codes
  // that ensures consistent similarity results for the same input.
  const vector = new Array(1536).fill(0).map((_, i) => {
    const code = text.charCodeAt(i % text.length) || 1;
    return (Math.sin(code + i) * 0.1);
  });
  // Normalize vector
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  return vector.map(v => v / (magnitude || 1));
};

export const runOfficerChatAssistant = async (
  context: string,
  userMessage: string
): Promise<string> => {
  if (isDummyAI || !anthropic) {
    const mockResponses = [
      "Based on current caseloads, Cyber Cell holds 45% of pending grievances, mostly linked to UPI scams. Sector 20 PS has the highest volume.",
      "The average resolution time for Women Safety complaints is currently 2.4 days, well within the target threshold of 3 days.",
      "I see a 12% rise in Property Dispute complaints in the Gautam Buddha Nagar district over the last month.",
      "Officer workload is distributed. SHO Sector 20 is handling 15 active cases, while anti-corruption unit has 3 active investigations."
    ];
    return mockResponses[Math.floor(Math.random() * mockResponses.length)] + " [AI Mock Assistant Response]";
  }

  try {
    const response = await anthropic.messages.create({
      model: MODEL_SMART,
      max_tokens: 1024,
      system: `You are an executive RAG assistant for senior UP Police officers in the NIVARAN platform.
Here is the retrieved context regarding complaints, performance, and workloads:
${context}

Provide a precise, data-driven answer based on this context. Be concise and professional. Do not invent any numbers not present in the context.`,
      messages: [
        { role: 'user', content: userMessage },
      ],
    });

    return response.content[0].type === 'text'
      ? response.content[0].text
      : 'No answer generated.';
  } catch (error) {
    console.error('❌ Officer assistant chat failed:', error);
    return 'Failed to execute officer assistant prompt due to AI connection issues.';
  }
};
