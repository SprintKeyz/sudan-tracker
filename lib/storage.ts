// lib/storage.ts
import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data.json');

// The initial state if no file exists
const DEFAULT_DATA = {
  "Seahawks": 0,
  "Bad Bunny": 0,
  "Patriots": 0
};

export async function getCounts() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, create it
    await fs.writeFile(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
    return DEFAULT_DATA;
  }
}

export async function updateCount(category: string, increment: number) {
  const current = await getCounts();
  
  if (typeof current[category] === 'number') {
    current[category] += increment;
    // Prevent negative numbers
    if (current[category] < 0) current[category] = 0;
    
    await fs.writeFile(DB_PATH, JSON.stringify(current, null, 2));
    return current;
  }
  return null;
}