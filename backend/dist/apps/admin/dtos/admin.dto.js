import { z } from 'zod';
export const updateLimitsSchema = z.object({
    uploadLimit: z.number().int().min(0).optional(),
    searchLimit: z.number().int().min(0).optional(),
});
