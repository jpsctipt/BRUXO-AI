
export interface LogEntry {
  timestamp: string;
  type: 'info' | 'error' | 'success' | 'warning';
  message: string;
  user?: string;
}

export interface GeneratedScript {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  pcUsage: string;
  mobileUsage: string;
  functionality: string;
  requirements: string;
  createdAt: number;
}

export enum GameTarget {
  ROBLOX = 'Roblox (Luau)',
  MINECRAFT = 'Minecraft (Java/JS)',
  UNITY = 'Unity (C#)',
  GODOT = 'Godot (GDScript)',
  BROWSER = 'Browser/JS'
}

export type UserPlan = 'FREE' | 'PRO' | 'MODERADOR' | 'ADMIN_SUPREMO';

export interface UserActivity {
  action: string;
  timestamp: string;
}

export interface User {
  username: string;
  password: string;
  plan: UserPlan;
  scriptsCreatedToday: number;
  lastScriptDate: string; // YYYY-MM-DD
  registeredAt: string;
  lastLogin: string;
  activities: UserActivity[];
}

export interface SiteConfig {
  freeDailyLimit: number;
  maintenanceMode: boolean;
  proPrice: number;
  announcement: string;
}

export type AppView = 'generator' | 'vault' | 'admin' | 'profile';
