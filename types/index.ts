// Calendar Types
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string; // ISO date string
  end: string; // ISO date string
  allDay: boolean;
  color: string;
  assignedTo?: string; // Family member ID
  recurring?: RecurringPattern;
  source?: 'local' | 'google';
  externalId?: string;
}

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: string;
}

// Photo Types
export interface Photo {
  id: string;
  url: string;
  title?: string;
  albumId?: string;
  uploadedAt: string;
  favorite: boolean;
}

export interface Album {
  id: string;
  name: string;
  coverPhotoId?: string;
  createdAt: string;
}

// Todo Types
export interface Todo {
  id: string;
  listId: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string;
  recurring?: RecurringPattern;
  createdAt: string;
}

export interface TodoList {
  id: string;
  name: string;
  color: string;
  icon: string;
}

// Meal Planning Types
export interface Meal {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  recipe?: string;
  ingredients: string[];
}

// Grocery Types
export interface GroceryItem {
  id: string;
  name: string;
  category: GroceryCategory;
  checked: boolean;
  quantity?: string;
}

export type GroceryCategory = 
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'bakery'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'household'
  | 'other';

// Family Member Types
export interface FamilyMember {
  id: string;
  name: string;
  avatar: string; // emoji or image URL
  color: string;
}

// Weather Types
export interface WeatherData {
  location: string;
  current: {
    temp: number;
    condition: string;
    icon: string;
    humidity: number;
    windSpeed: number;
  };
  forecast: WeatherForecast[];
  lastUpdated: string;
}

export interface WeatherForecast {
  date: string;
  tempHigh: number;
  tempLow: number;
  condition: string;
  icon: string;
}

// Theme Types
export type Theme = 'light' | 'dark' | 'system';

// Shared data storage
export interface AppData {
  calendarEvents: CalendarEvent[];
  todos: Todo[];
  todoLists: TodoList[];
  meals: Meal[];
  groceryItems: GroceryItem[];
  photos: Photo[];
  albums: Album[];
  familyMembers: FamilyMember[];
}

export type DataResource =
  | 'calendar-events'
  | 'todos'
  | 'todo-lists'
  | 'meals'
  | 'grocery-items'
  | 'photos'
  | 'albums'
  | 'family-members';

