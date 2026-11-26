/** Dream Condo Tycoon - Core Types */

export type UnitType = 'studio' | 'one_bed' | 'penthouse';
export type TenantType = 'single' | 'couple' | 'family' | 'senior';
export type FurnitureCategory = 'bed' | 'sofa' | 'table' | 'kitchen' | 'bath' | 'decor' | 'appliance';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Unit {
  id: string;
  type: UnitType;
  gridPos: Vec2;           // top-left grid coordinate
  size: Vec2;              // grid cells (w, h)
  furniture: FurnitureInstance[];
  tenant: Tenant | null;
  rent: number;            // monthly rent
  baseRent: number;
  condition: number;       // 0-100, affects rent & tenant happiness
  floor: number;           // 0 = ground, 1 = first, etc.
}

export interface FurnitureInstance {
  id: string;
  templateId: string;
  gridPos: Vec2;           // relative to unit top-left
  rotation: 0 | 90 | 180 | 270;
  condition: number;       // 0-100
}

export interface FurnitureTemplate {
  id: string;
  name: string;
  category: FurnitureCategory;
  size: Vec2;              // grid cells
  price: number;
  comfort: number;         // tenant happiness bonus
  style: number;           // reputation bonus
  durability: number;      // condition loss per month
  rarity: Rarity;
  spriteKey: string;       // asset key
}

export interface Tenant {
  id: string;
  name: string;
  type: TenantType;
  age: number;
  job: string;
  income: number;          // monthly income
  happiness: number;       // 0-100
  needs: TenantNeeds;
  preferences: TenantPreferences;
  moveInDay: number;
  leaseEndDay: number;     // 0 = month-to-month
  spriteKey: string;
}

export interface TenantNeeds {
  comfort: number;         // 0-100
  space: number;           // 0-100
  style: number;           // 0-100
  location: number;        // 0-100 (floor preference, view, etc.)
}

export interface TenantPreferences {
  minComfort: number;
  minSpace: number;
  preferredFloor: number;  // -1 = any
  petFriendly: boolean;
  quietBuilding: boolean;
}

export interface FurnitureTemplate {
  id: string;
  name: string;
  category: FurnitureCategory;
  size: Vec2;
  price: number;
  comfort: number;
  style: number;
  durability: number;
  rarity: Rarity;
  spriteKey: string;
}

export interface GameState {
  // Meta
  day: number;
  money: number;
  reputation: number;      // 0-1000+, unlocks content
  
  // Building
  floors: number;          // current floors built (1-10)
  units: Unit[];           // all units in building
  gridWidth: number;       // 6
  gridHeightPerFloor: number; // 10
  
  // Tenants
  tenantPool: Tenant[];    // available tenants
  waitingList: Tenant[];   // tenants wanting to move in
  
  // Furniture shop
  ownedFurniture: FurnitureInstance[]; // in storage
  
  // Events
  activeEvents: GameEvent[];
  eventHistory: GameEvent[];
  
  // Stats
  totalRentCollected: number;
  totalSpent: number;
  tenantsHoused: number;
  maxTenantsHoused: number;
}

export interface GameEvent {
  id: string;
  type: 'tenant_request' | 'maintenance' | 'complaint' | 'celebration' | 'special';
  day: number;
  title: string;
  description: string;
  choices?: EventChoice[];
  resolved: boolean;
  outcome?: string;
}

export interface EventChoice {
  id: string;
  text: string;
  cost?: number;
  effect?: (state: GameState) => GameState;
}

export interface SaveData {
  version: number;
  timestamp: number;
  state: GameState;
}

// Unit type definitions
export const UNIT_TYPES: Record<UnitType, { 
  name: string; 
  size: Vec2; 
  baseRent: number; 
  minComfort: number;
  minSpace: number;
  buildCost: number;
  spriteKey: string;
}> = {
  studio: {
    name: 'Monolocale',
    size: { x: 2, y: 3 },
    baseRent: 450,
    minComfort: 30,
    minSpace: 20,
    buildCost: 8000,
    spriteKey: 'unit_studio',
  },
  one_bed: {
    name: 'Bilocale',
    size: { x: 3, y: 4 },
    baseRent: 750,
    minComfort: 45,
    minSpace: 35,
    buildCost: 15000,
    spriteKey: 'unit_one_bed',
  },
  penthouse: {
    name: 'Attico',
    size: { x: 4, y: 5 },
    baseRent: 1500,
    minComfort: 70,
    minSpace: 60,
    buildCost: 40000,
    spriteKey: 'unit_penthouse',
  },
};

// Tenant type definitions
export const TENANT_TYPES: Record<TenantType, {
  name: string;
  baseIncome: number;
  comfortNeed: number;
  spaceNeed: number;
  styleNeed: number;
  leaseLength: number; // days
  spritePrefix: string;
}> = {
  single: {
    name: 'Single',
    baseIncome: 1800,
    comfortNeed: 40,
    spaceNeed: 30,
    styleNeed: 30,
    leaseLength: 180,
    spritePrefix: 'tenant_single',
  },
  couple: {
    name: 'Coppia',
    baseIncome: 3200,
    comfortNeed: 55,
    spaceNeed: 45,
    styleNeed: 40,
    leaseLength: 360,
    spritePrefix: 'tenant_couple',
  },
  family: {
    name: 'Famiglia',
    baseIncome: 4000,
    comfortNeed: 60,
    spaceNeed: 70,
    styleNeed: 35,
    leaseLength: 540,
    spritePrefix: 'tenant_family',
  },
  senior: {
    name: 'Anziano',
    baseIncome: 1500,
    comfortNeed: 50,
    spaceNeed: 25,
    styleNeed: 20,
    leaseLength: 720,
    spritePrefix: 'tenant_senior',
  },
};

// Furniture templates
export const FURNITURE_TEMPLATES: FurnitureTemplate[] = [
  // Beds
  { id: 'bed_basic', name: 'Letto Base', category: 'bed', size: { x: 2, y: 1 }, price: 200, comfort: 15, style: 5, durability: 2, rarity: 'common', spriteKey: 'bed_basic' },
  { id: 'bed_double', name: 'Letto Matrimoniale', category: 'bed', size: { x: 2, y: 1 }, price: 500, comfort: 25, style: 10, durability: 1, rarity: 'uncommon', spriteKey: 'bed_double' },
  { id: 'bed_king', name: 'Letto King Size', category: 'bed', size: { x: 2, y: 1 }, price: 1200, comfort: 40, style: 20, durability: 1, rarity: 'rare', spriteKey: 'bed_king' },
  { id: 'bed_bunk', name: 'Letto a Castello', category: 'bed', size: { x: 2, y: 1 }, price: 350, comfort: 10, style: 5, durability: 2, rarity: 'common', spriteKey: 'bed_bunk' },
  
  // Sofas
  { id: 'sofa_basic', name: 'Divano Base', category: 'sofa', size: { x: 2, y: 1 }, price: 300, comfort: 15, style: 10, durability: 2, rarity: 'common', spriteKey: 'sofa_basic' },
  { id: 'sofa_sectional', name: 'Divano Angolare', category: 'sofa', size: { x: 3, y: 2 }, price: 800, comfort: 30, style: 20, durability: 1, rarity: 'uncommon', spriteKey: 'sofa_sectional' },
  { id: 'sofa_chesterfield', name: 'Chesterfield', category: 'sofa', size: { x: 2, y: 1 }, price: 2000, comfort: 35, style: 40, durability: 1, rarity: 'epic', spriteKey: 'sofa_chesterfield' },
  
  // Tables
  { id: 'table_small', name: 'Tavolino', category: 'table', size: { x: 1, y: 1 }, price: 100, comfort: 5, style: 5, durability: 1, rarity: 'common', spriteKey: 'table_small' },
  { id: 'table_dining', name: 'Tavolo da Pranzo', category: 'table', size: { x: 2, y: 2 }, price: 400, comfort: 10, style: 15, durability: 1, rarity: 'common', spriteKey: 'table_dining' },
  { id: 'table_designer', name: 'Tavolo Design', category: 'table', size: { x: 2, y: 2 }, price: 1500, comfort: 15, style: 35, durability: 1, rarity: 'rare', spriteKey: 'table_designer' },
  
  // Kitchen
  { id: 'kitchen_basic', name: 'Angolo Cottura', category: 'kitchen', size: { x: 2, y: 1 }, price: 500, comfort: 20, style: 10, durability: 2, rarity: 'common', spriteKey: 'kitchen_basic' },
  { id: 'kitchen_modern', name: 'Cucina Moderna', category: 'kitchen', size: { x: 3, y: 2 }, price: 2000, comfort: 35, style: 30, durability: 1, rarity: 'uncommon', spriteKey: 'kitchen_modern' },
  { id: 'kitchen_pro', name: 'Cucina Professionale', category: 'kitchen', size: { x: 3, y: 2 }, price: 5000, comfort: 50, style: 50, durability: 1, rarity: 'epic', spriteKey: 'kitchen_pro' },
  
  // Bath
  { id: 'bath_basic', name: 'Bagno Base', category: 'bath', size: { x: 2, y: 1 }, price: 800, comfort: 25, style: 5, durability: 3, rarity: 'common', spriteKey: 'bath_basic' },
  { id: 'bath_spa', name: 'Bagno Spa', category: 'bath', size: { x: 2, y: 2 }, price: 3000, comfort: 45, style: 35, durability: 1, rarity: 'rare', spriteKey: 'bath_spa' },
  
  // Appliances
  { id: 'fridge_basic', name: 'Frigo Base', category: 'appliance', size: { x: 1, y: 1 }, price: 300, comfort: 10, style: 5, durability: 2, rarity: 'common', spriteKey: 'fridge_basic' },
  { id: 'fridge_smart', name: 'Frigo Smart', category: 'appliance', size: { x: 1, y: 1 }, price: 1200, comfort: 20, style: 20, durability: 1, rarity: 'uncommon', spriteKey: 'fridge_smart' },
  { id: 'washer', name: 'Lavatrice', category: 'appliance', size: { x: 1, y: 1 }, price: 400, comfort: 15, style: 5, durability: 2, rarity: 'common', spriteKey: 'washer' },
  { id: 'ac_unit', name: 'Condizionatore', category: 'appliance', size: { x: 1, y: 1 }, price: 600, comfort: 20, style: 10, durability: 2, rarity: 'uncommon', spriteKey: 'ac_unit' },
  
  // Decor
  { id: 'plant_small', name: 'Pianta Piccola', category: 'decor', size: { x: 1, y: 1 }, price: 50, comfort: 5, style: 10, durability: 1, rarity: 'common', spriteKey: 'plant_small' },
  { id: 'plant_large', name: 'Pianta Grande', category: 'decor', size: { x: 1, y: 2 }, price: 200, comfort: 10, style: 20, durability: 1, rarity: 'uncommon', spriteKey: 'plant_large' },
  { id: 'art_basic', name: 'Quadro', category: 'decor', size: { x: 1, y: 1 }, price: 150, comfort: 5, style: 15, durability: 1, rarity: 'common', spriteKey: 'art_basic' },
  { id: 'art_masterpiece', name: 'Opera d\'Arte', category: 'decor', size: { x: 1, y: 1 }, price: 5000, comfort: 10, style: 80, durability: 1, rarity: 'legendary', spriteKey: 'art_masterpiece' },
  { id: 'rug', name: 'Tappeto', category: 'decor', size: { x: 2, y: 2 }, price: 300, comfort: 10, style: 15, durability: 1, rarity: 'common', spriteKey: 'rug' },
  { id: 'lamp_floor', name: 'Lampada da Terra', category: 'decor', size: { x: 1, y: 1 }, price: 200, comfort: 5, style: 15, durability: 1, rarity: 'common', spriteKey: 'lamp_floor' },
  { id: 'tv_basic', name: 'TV Base', category: 'decor', size: { x: 2, y: 1 }, price: 400, comfort: 15, style: 10, durability: 2, rarity: 'common', spriteKey: 'tv_basic' },
  { id: 'tv_smart', name: 'Smart TV 65"', category: 'decor', size: { x: 2, y: 1 }, price: 1500, comfort: 25, style: 30, durability: 1, rarity: 'rare', spriteKey: 'tv_smart' },
];

// Rarity colors
export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#9ca3af',
  uncommon: '#22c55e',
  rare: '#3b82f6',
  epic: '#a855f7',
  legendary: '#f59e0b',
};

export const GRID_CELL_SIZE = 32; // pixels
export const GRID_WIDTH = 6;
export const GRID_HEIGHT_PER_FLOOR = 10;