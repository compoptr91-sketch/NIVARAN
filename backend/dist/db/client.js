import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config/env.js';
// Setup connection query client with retry logic
const setupClient = () => {
    const connectionString = config.DATABASE_URL;
    // Use a query client
    const queryClient = postgres(connectionString, {
        max: 10,
        idle_timeout: 20,
        connect_timeout: 10,
        onparameter: () => { },
    });
    return drizzle(queryClient);
};
export const db = setupClient();
