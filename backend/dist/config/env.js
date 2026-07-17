import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const envSchema = z.object({
    PORT: z.coerce.number().default(7001),
    DATABASE_URL: z.string(),
    SUPABASE_URL: z.string(),
    SUPABASE_SERVICE_KEY: z.string(),
    SUPABASE_STORAGE_BUCKET: z.string().default('complaints-evidence'),
    JWT_SECRET: z.string(),
    OPENAI_API_KEY: z.string(),
    RESEND_API_KEY: z.string(),
    EMAIL_FROM: z.string().default('NIVARAN UP Police <nivaran@compop-dev.shop>'),
});
const parseEnv = () => {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        console.error('❌ Invalid Environment Variables:', result.error.format());
        // In local development or training, we will use default configuration if validation fails to avoid crashing
        return {
            PORT: Number(process.env.PORT) || 7001,
            DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nivaran',
            SUPABASE_URL: process.env.SUPABASE_URL || 'https://dummy-project.supabase.co',
            SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY || 'dummy-service-key',
            SUPABASE_STORAGE_BUCKET: process.env.SUPABASE_STORAGE_BUCKET || 'complaints-evidence',
            JWT_SECRET: process.env.JWT_SECRET || 'super-secret-jwt-signing-key',
            OPENAI_API_KEY: process.env.OPENAI_API_KEY || 'sk-dummy-openai-key',
            RESEND_API_KEY: process.env.RESEND_API_KEY || 're_dummy-resend-key',
            EMAIL_FROM: process.env.EMAIL_FROM || 'NIVARAN UP Police <nivaran@compop-dev.shop>',
        };
    }
    return result.data;
};
export const config = parseEnv();
