import { type ClassValue, clsx } from '@/lib/clsx';

// Simple cn function without tailwind-merge for now
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

// Format date for display
export function formatDate(date: Date | string, format: 'short' | 'long' | 'time' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  switch (format) {
    case 'short':
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    case 'long':
      return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    case 'time':
      return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    default:
      return d.toLocaleDateString();
  }
}

// Get greeting based on time of day
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Color palette for family members
export const memberColors = [
  '#f97316', // orange
  '#3b82f6', // blue
  '#22c55e', // green
  '#a855f7', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#eab308', // yellow
  '#ef4444', // red
];

// Avatar emojis
export const avatarEmojis = [
  '👨', '👩', '👦', '👧', '👶', '🧑', '👴', '👵',
  '🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🦁', '🐸',
];

// Grocery categories with icons
export const groceryCategories = {
  produce: { label: 'Produce', icon: '🥬' },
  dairy: { label: 'Dairy', icon: '🧀' },
  meat: { label: 'Meat & Seafood', icon: '🥩' },
  bakery: { label: 'Bakery', icon: '🍞' },
  frozen: { label: 'Frozen', icon: '🧊' },
  pantry: { label: 'Pantry', icon: '🥫' },
  beverages: { label: 'Beverages', icon: '🥤' },
  snacks: { label: 'Snacks', icon: '🍿' },
  household: { label: 'Household', icon: '🧹' },
  other: { label: 'Other', icon: '📦' },
};

// Weather condition icons mapping
export const weatherIcons: Record<string, string> = {
  clear: '☀️',
  sunny: '☀️',
  'partly-cloudy': '⛅',
  cloudy: '☁️',
  overcast: '☁️',
  rain: '🌧️',
  drizzle: '🌦️',
  snow: '❄️',
  thunderstorm: '⛈️',
  fog: '🌫️',
  wind: '💨',
  default: '🌡️',
};

// Get weather icon from condition code
export function getWeatherIcon(code: number): string {
  if (code === 0) return weatherIcons.clear;
  if (code <= 3) return weatherIcons['partly-cloudy'];
  if (code <= 49) return weatherIcons.fog;
  if (code <= 59) return weatherIcons.drizzle;
  if (code <= 69) return weatherIcons.rain;
  if (code <= 79) return weatherIcons.snow;
  if (code <= 99) return weatherIcons.thunderstorm;
  return weatherIcons.default;
}

// Get weather description from code
export function getWeatherDescription(code: number): string {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 49) return 'Foggy';
  if (code <= 59) return 'Drizzle';
  if (code <= 69) return 'Rain';
  if (code <= 79) return 'Snow';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

