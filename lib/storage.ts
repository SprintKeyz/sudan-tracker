// lib/storage.ts
import { Redis } from '@upstash/redis'

const redis = Redis.fromEnv()
const DB_KEY = 'tracker_data';

const DEFAULT_DATA = {
  "Seahawks": 0,
  "Bad Bunny": 0,
  "Patriots": 0
};

export async function getCounts() {
  try {
    const data = await redis.get<Record<string, number>>(DB_KEY);
    return data || DEFAULT_DATA;
  } catch (error) {
    console.error("Redis Get Error:", error);
    return DEFAULT_DATA;
  }
}

export async function updateCount(category: string, increment: number) {
  try {
    const current = await getCounts() as Record<string, number>;
    
    // Reset Logic
    if (increment === -999) {
      await redis.set(DB_KEY, DEFAULT_DATA);
      return DEFAULT_DATA;
    }

    // Check if the category exists in our record
    if (category in current) {
      current[category] = Math.max(0, current[category] + increment);
      await redis.set(DB_KEY, current);
      return current;
    }
    
    return null;
  } catch (error) {
    console.error("Redis Set Error:", error);
    return null;
  }
}