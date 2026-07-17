import { createClient } from '@supabase/supabase-js';
import { config } from '../config/env.js';
import fs from 'fs';
import path from 'path';

let supabase: any = null;
const isDummySupabase = config.SUPABASE_URL.includes('dummy') || config.SUPABASE_SERVICE_KEY.includes('dummy');

if (!isDummySupabase) {
  try {
    supabase = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY);
  } catch (error) {
    console.warn('⚠️ Supabase Storage client failed to initialize. Falling back to local storage.');
  }
}

// Ensure local uploads directory exists for fallback
const localUploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(localUploadsDir)) {
  fs.mkdirSync(localUploadsDir, { recursive: true });
}

/**
 * Ensures the Supabase storage bucket exists, creating it if necessary.
 * Returns true if bucket is ready, false if it could not be ensured.
 */
const ensureBucketExists = async (): Promise<boolean> => {
  if (!supabase) return false;
  try {
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    if (listError) {
      console.warn('⚠️ Could not list Supabase buckets:', listError.message);
      return false;
    }

    const bucketExists = buckets?.some((b: any) => b.name === config.SUPABASE_STORAGE_BUCKET);
    if (!bucketExists) {
      console.log(`🪣 Supabase bucket "${config.SUPABASE_STORAGE_BUCKET}" not found. Creating it...`);
      const { error: createError } = await supabase.storage.createBucket(config.SUPABASE_STORAGE_BUCKET, {
        public: true,
        fileSizeLimit: 52428800, // 50MB limit
      });
      if (createError) {
        console.warn(`⚠️ Could not create bucket "${config.SUPABASE_STORAGE_BUCKET}": ${createError.message}`);
        return false;
      }
      console.log(`✅ Supabase bucket "${config.SUPABASE_STORAGE_BUCKET}" created successfully.`);
    }
    return true;
  } catch (err) {
    console.warn('⚠️ Bucket check/creation failed:', err);
    return false;
  }
};

// Eagerly check/create bucket on startup
if (supabase) {
  ensureBucketExists().catch(() => {
    console.warn('⚠️ Supabase bucket setup failed. File uploads will use local storage fallback.');
  });
}

export const uploadFile = async (
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> => {
  const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${fileName}`;

  // If Supabase is active, try to upload there
  if (supabase) {
    // Ensure bucket exists before attempting upload
    const bucketReady = await ensureBucketExists();

    if (bucketReady) {
      try {
        const { data, error } = await supabase.storage
          .from(config.SUPABASE_STORAGE_BUCKET)
          .upload(uniqueName, fileBuffer, {
            contentType: mimeType,
            cacheControl: '3600',
            upsert: false
          });

        if (error) throw error;

        const { data: publicUrlData } = supabase.storage
          .from(config.SUPABASE_STORAGE_BUCKET)
          .getPublicUrl(uniqueName);

        if (publicUrlData?.publicUrl) {
          console.log(`✅ Uploaded file to Supabase: ${publicUrlData.publicUrl}`);
          return publicUrlData.publicUrl;
        }
      } catch (error) {
        console.warn('⚠️ Supabase storage upload failed, using local fallback:', (error as any)?.message ?? error);
      }
    }
  }

  // Fallback to saving file locally
  try {
    const localPath = path.join(localUploadsDir, uniqueName);
    fs.writeFileSync(localPath, fileBuffer);
    const localUrl = `http://localhost:${config.PORT}/uploads/${uniqueName}`;
    console.log(`✅ Uploaded file to Local Storage Fallback: ${localUrl}`);
    return localUrl;
  } catch (error) {
    console.error('❌ Failed to write file locally:', error);
    throw new Error('File upload failed on all storage providers.');
  }
};
