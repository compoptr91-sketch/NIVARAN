import { createClient } from '@supabase/supabase-js';
import { config } from '../config/env.js';
import fs from 'fs';
import path from 'path';
let supabase = null;
const isDummySupabase = config.SUPABASE_URL.includes('dummy') || config.SUPABASE_SERVICE_KEY.includes('dummy');
if (!isDummySupabase) {
    try {
        supabase = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY);
    }
    catch (error) {
        console.warn('⚠️ Supabase Storage client failed to initialize. Falling back to local storage.');
    }
}
// Ensure local uploads directory exists for fallback
const localUploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(localUploadsDir)) {
    fs.mkdirSync(localUploadsDir, { recursive: true });
}
export const uploadFile = async (fileBuffer, fileName, mimeType) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${fileName}`;
    // If Supabase is active, upload there
    if (supabase) {
        try {
            const { data, error } = await supabase.storage
                .from(config.SUPABASE_STORAGE_BUCKET)
                .upload(uniqueName, fileBuffer, {
                contentType: mimeType,
                cacheControl: '3600',
                upsert: false
            });
            if (error)
                throw error;
            const { data: publicUrlData } = supabase.storage
                .from(config.SUPABASE_STORAGE_BUCKET)
                .getPublicUrl(uniqueName);
            if (publicUrlData?.publicUrl) {
                console.log(`✅ Uploaded file to Supabase: ${publicUrlData.publicUrl}`);
                return publicUrlData.publicUrl;
            }
        }
        catch (error) {
            console.error('❌ Supabase storage upload failed, attempting local fallback:', error);
        }
    }
    // Fallback to saving file locally
    try {
        const localPath = path.join(localUploadsDir, uniqueName);
        fs.writeFileSync(localPath, fileBuffer);
        const localUrl = `http://localhost:${config.PORT}/uploads/${uniqueName}`;
        console.log(`✅ Uploaded file to Local Storage Fallback: ${localUrl}`);
        return localUrl;
    }
    catch (error) {
        console.error('❌ Failed to write file locally:', error);
        throw new Error('File upload failed on all storage providers.');
    }
};
