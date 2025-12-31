import { AppData, Habit } from '../types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'habitflow_data_v1';
const DEFAULT_DATA: AppData = { 
  habits: [], 
  completions: {}, 
  notes: {} 
};

// Simple encryption using btoa/atob with a basic key
// Note: This is basic obfuscation, not true encryption
const SECRET_KEY = 'habitflow_secret_v1'; // In a real app, this should be derived from user password

const encrypt = (data: string): string => {
  try {
    // Simple XOR encryption with base64 encoding
    let result = '';
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(
        data.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      );
    }
    return btoa(result);
  } catch (e) {
    console.error("Encryption failed", e);
    return data; // Fallback to plaintext
  }
};

const decrypt = (data: string): string => {
  try {
    const decoded = atob(data);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(
        decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      );
    }
    return result;
  } catch (e) {
    console.error("Decryption failed", e);
    return data; // Fallback to plaintext
  }
};

export const loadData = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    
    // Try to decrypt, fallback to plain JSON
    let parsed;
    try {
      const decrypted = decrypt(raw);
      parsed = JSON.parse(decrypted);
    } catch {
      // If decryption fails, try parsing as plain JSON (backward compatibility)
      parsed = JSON.parse(raw);
    }
    
    return parsed;
  } catch (e) {
    console.error("Failed to load data", e);
    return DEFAULT_DATA;
  }
};

export const saveData = (data: AppData) => {
  try {
    // Validate data before saving
    const validatedData = {
      ...data,
      habits: data.habits.map(habit => ({
        ...habit,
        name: validateHabitName(habit.name)
      }))
    };
    
    const serialized = JSON.stringify(validatedData);
    const encrypted = encrypt(serialized);
    localStorage.setItem(STORAGE_KEY, encrypted);
  } catch (e) {
    console.error("Failed to save data", e);
  }
};

export const generateId = (): string => {
  return uuidv4();
};

export const validateHabitName = (name: string): string => {
  // Trim whitespace and limit length
  let validated = name.trim();
  
  // Limit to 100 characters
  if (validated.length > 100) {
    validated = validated.substring(0, 100);
  }
  
  // Remove control characters
  validated = validated.replace(/[\x00-\x1F\x7F]/g, '');
  
  return validated;
};