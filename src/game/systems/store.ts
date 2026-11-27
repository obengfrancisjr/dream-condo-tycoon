/** Dream Condo Tycoon - Zustand Store */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  GameState, 
  Unit, 
  Tenant, 
  FurnitureInstance, 
  FurnitureTemplate,
  UnitType,
  TenantType,
  Vec2,
  GameEvent,
  SaveData,
  UNIT_TYPES,
  TENANT_TYPES,
  FURNITURE_TEMPLATES,
} from '@/game/types';
import { GRID_WIDTH, GRID_HEIGHT_PER_FLOOR } from '@/game/types';

// Store actions type
type GameActions = {
  // Actions
  nextDay(): void;
  buildUnit(type: UnitType, pos: Vec2, floor: number): boolean;
  removeUnit(unitId: string): void;
  buyFurniture(templateId: string): boolean;
  placeFurniture(unitId: string, furniture: FurnitureInstance): boolean;
  removeFurniture(unitId: string, furnitureId: string): void;
  assignTenant(unitId: string, tenantId: string): boolean;
  evictTenant(unitId: string): void;
  collectRent(): void;
  resolveEvent(eventId: string, choiceId: string): void;
  dismissEvent(eventId: string): void;
  addFloor(): boolean;
  refreshTenantPool(): void;
  saveGame(): SaveData;
  loadGame(data: SaveData): boolean;
  resetGame(): void;
  // Getters
  getUnitAt(floor: number, x: number, y: number): Unit | null;
  getValidPositions(unitType: UnitType, floor: number): Vec2[];
  getUnitComfort(unit: Unit): number;
  getUnitStyle(unit: Unit): number;
  getUnitSpace(unit: Unit): number;
  getAffordableTenants(unit: Unit): Tenant[];
  getFurnitureTemplate(id: string): FurnitureTemplate | undefined;
};

type GameStore = GameState & GameActions;

// Initial state
const createInitialState = (): GameState => ({
  day: 1,
  money: 25000,
  reputation: 0,
  
  floors: 1,
  units: [],
  gridWidth: GRID_WIDTH,
  gridHeightPerFloor: GRID_HEIGHT_PER_FLOOR,
  
  tenantPool: [],
  waitingList: [],
  
  ownedFurniture: [],
  
  activeEvents: [],
  eventHistory: [],
  
  totalRentCollected: 0,
  totalSpent: 0,
  tenantsHoused: 0,
  maxTenantsHoused: 0,
});

// Helper functions
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const getFurnitureTemplate = (id: string): FurnitureTemplate | undefined => 
  FURNITURE_TEMPLATES.find(f => f.id === id);

const getUnitTypeData = (type: UnitType) => UNIT_TYPES[type];

const getTenantTypeData = (type: TenantType) => TENANT_TYPES[type];

// Check if a unit can be placed at grid position
const canPlaceUnit = (state: GameState, unitType: UnitType, gridPos: Vec2, floor: number): boolean => {
  const unitData = getUnitTypeData(unitType);
  const { x, y } = gridPos;
  const { x: w, y: h } = unitData.size;
  
  // Check bounds
  if (x < 0 || y < 0 || x + w > GRID_WIDTH || y + h > GRID_HEIGHT_PER_FLOOR) return false;
  if (floor >= state.floors) return false;
  
  // Check overlap with existing units on same floor
  for (const unit of state.units) {
    if (unit.floor !== floor) continue;
    const ux = unit.gridPos.x;
    const uy = unit.gridPos.y;
    const uw = unit.size.x;
    const uh = unit.size.y;
    
    if (!(x + w <= ux || ux + uw <= x || y + h <= uy || uy + uh <= y)) {
      return false; // Overlap
    }
  }
  
  return true;
};

// Find valid positions for a unit type on a floor
const findValidPositions = (state: GameState, unitType: UnitType, floor: number): Vec2[] => {
  const positions: Vec2[] = [];
  const unitData = getUnitTypeData(unitType);
  
  for (let y = 0; y <= GRID_HEIGHT_PER_FLOOR - unitData.size.y; y++) {
    for (let x = 0; x <= GRID_WIDTH - unitData.size.x; x++) {
      if (canPlaceUnit(state, unitType, { x, y }, floor)) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
};

// Generate a random tenant
const generateTenant = (day: number, reputation: number): Tenant => {
  const types: TenantType[] = ['single', 'couple', 'family', 'senior'];
  // Higher reputation = better tenants more likely
  const weights = reputation > 500 ? [0.2, 0.3, 0.4, 0.1] : 
                  reputation > 200 ? [0.3, 0.35, 0.25, 0.1] : [0.4, 0.3, 0.2, 0.1];
  
  let rand = Math.random();
  let selectedType: TenantType = 'single';
  for (let i = 0; i < types.length; i++) {
    rand -= weights[i];
    if (rand <= 0) { selectedType = types[i]; break; }
  }
  
  const typeData = getTenantTypeData(selectedType);
  const names = {
    single: ['Marco', 'Giulia', 'Luca', 'Sara', 'Andrea', 'Elena', 'Matteo', 'Chiara'],
    couple: ['Marco & Giulia', 'Luca & Sara', 'Andrea & Elena', 'Matteo & Chiara', 'Davide & Laura'],
    family: ['Fam. Rossi', 'Fam. Bianchi', 'Fam. Verdi', 'Fam. Neri', 'Fam. Gialli'],
    senior: ['Sig. Rossi', 'Sig.ra Bianchi', 'Sig. Verdi', 'Sig. Neri'],
  };
  
  const nameList = names[selectedType];
  const name = nameList[Math.floor(Math.random() * nameList.length)];
  const age = selectedType === 'senior' ? 65 + Math.floor(Math.random() * 20) :
              selectedType === 'family' ? 30 + Math.floor(Math.random() * 15) :
              selectedType === 'couple' ? 25 + Math.floor(Math.random() * 15) :
              22 + Math.floor(Math.random() * 12);
  
  const jobs = ['Impiegato', 'Insegnante', 'Infermiere', 'Sviluppatore', 'Designer', 'Commesso', 'Cuoco', 'Autista', 'Pensionato'];
  const job = jobs[Math.floor(Math.random() * jobs.length)];
  
  const incomeVariation = 0.8 + Math.random() * 0.4; // 0.8-1.2
  const income = Math.round(typeData.baseIncome * incomeVariation);
  
  const prefs = {
    minComfort: typeData.comfortNeed + Math.floor(Math.random() * 20) - 10,
    minSpace: typeData.spaceNeed + Math.floor(Math.random() * 15) - 7,
    preferredFloor: Math.random() < 0.3 ? Math.floor(Math.random() * 3) : -1,
    petFriendly: Math.random() < 0.2,
    quietBuilding: selectedType === 'senior' || Math.random() < 0.3,
  };
  
  return {
    id: generateId(),
    name,
    type: selectedType,
    age,
    job,
    income,
    happiness: 70 + Math.floor(Math.random() * 20),
    needs: {
      comfort: typeData.comfortNeed,
      space: typeData.spaceNeed,
      style: typeData.styleNeed,
      location: 50,
    },
    preferences: prefs,
    moveInDay: day,
    leaseEndDay: day + typeData.leaseLength + Math.floor(Math.random() * 90),
    spriteKey: `${typeData.spritePrefix}_${Math.floor(Math.random() * 3)}`,
  };
};

// Calculate unit comfort from furniture
const calculateUnitComfort = (unit: Unit): number => {
  let comfort = 0;
  for (const furn of unit.furniture) {
    const template = getFurnitureTemplate(furn.templateId);
    if (template) comfort += template.comfort * (furn.condition / 100);
  }
  return Math.min(100, comfort);
};

const calculateUnitStyle = (unit: Unit): number => {
  let style = 0;
  for (const furn of unit.furniture) {
    const template = getFurnitureTemplate(furn.templateId);
    if (template) style += template.style * (furn.condition / 100);
  }
  return Math.min(100, style);
};

const calculateUnitSpace = (unit: Unit): number => {
  const unitData = getUnitTypeData(unit.type);
  const totalCells = unitData.size.x * unitData.size.y;
  const usedCells = unit.furniture.reduce((sum, f) => {
    const t = getFurnitureTemplate(f.templateId);
    return sum + (t ? t.size.x * t.size.y : 0);
  }, 0);
  return Math.max(0, 100 - (usedCells / totalCells) * 100);
};

// Update unit rent based on comfort/style/condition
const updateUnitRent = (unit: Unit): Unit => {
  const unitData = getUnitTypeData(unit.type);
  const comfort = calculateUnitComfort(unit);
  const style = calculateUnitStyle(unit);
  const space = calculateUnitSpace(unit);
  const conditionFactor = unit.condition / 100;
  
  let multiplier = 1.0;
  multiplier += (comfort - 50) / 200; // -0.25 to +0.25
  multiplier += (style - 50) / 300;   // -0.17 to +0.17
  multiplier += (space - 50) / 400;   // -0.125 to +0.125
  multiplier *= conditionFactor;       // 0 to 1
  
  multiplier = Math.max(0.5, Math.min(2.0, multiplier));
  
  return { ...unit, rent: Math.round(unitData.baseRent * multiplier) };
};

// Check if tenant likes unit
const tenantMatchesUnit = (tenant: Tenant, unit: Unit): boolean => {
  const comfort = calculateUnitComfort(unit);
  const space = calculateUnitSpace(unit);
  const style = calculateUnitStyle(unit);
  
  if (comfort < tenant.preferences.minComfort) return false;
  if (space < tenant.preferences.minSpace) return false;
  if (tenant.preferences.preferredFloor >= 0 && unit.floor !== tenant.preferences.preferredFloor) return false;
  
  // Income check: rent should be <= 40% of income
  if (unit.rent > tenant.income * 0.4) return false;
  
  return true;
};

// Generate daily events
const generateDailyEvent = (day: number, state: GameState): GameEvent | null => {
  if (Math.random() > 0.15) return null; // 15% chance per day
  
  const eventTypes: GameEvent['type'][] = ['maintenance', 'complaint', 'celebration', 'tenant_request'];
  const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
  
  const events: Record<GameEvent['type'], { title: string; desc: string; choices: Omit<GameEvent, 'id'|'day'|'resolved'|'outcome'>['choices'] }> = {
    maintenance: {
      title: 'Manutenzione Richiesta',
      desc: 'Un inquilino segnala un problema: il bagno perde acqua.',
      choices: [
        { id: 'fix_now', text: 'Ripara subito (€200)', cost: 200, effect: (s) => ({ ...s, money: s.money - 200, reputation: s.reputation + 5 }) },
        { id: 'fix_later', text: 'Rimanda (gratis, -felicità)', cost: 0, effect: (s) => ({ ...s, reputation: s.reputation - 10 }) },
      ],
    },
    complaint: {
      title: 'Lamento Vicinato',
      desc: 'Gli inquilini si lamentano del rumore dalle unità adiacenti.',
      choices: [
        { id: 'soundproof', text: 'Insonorizza (€500)', cost: 500, effect: (s) => ({ ...s, money: s.money - 500, reputation: s.reputation + 10 }) },
        { id: 'warn', text: 'Ammonisci (gratis, -felicità)', cost: 0, effect: (s) => ({ ...s, reputation: s.reputation - 5 }) },
      ],
    },
    celebration: {
      title: 'Festa di Compleanno',
      desc: 'Un inquilino compie gli anni! Vuoi contribuire?',
      choices: [
        { id: 'gift', text: 'Regalo (€100, +felicità)', cost: 100, effect: (s) => ({ ...s, money: s.money - 100, reputation: s.reputation + 8 }) },
        { id: 'card', text: 'Solo biglietto (gratis)', cost: 0, effect: (s) => ({ ...s, reputation: s.reputation + 2 }) },
      ],
    },
    tenant_request: {
      title: 'Richiesta Inquilino',
      desc: 'Un inquilino chiede un miglioramento: "Servirebbe un condizionatore".',
      choices: [
        { id: 'buy_ac', text: 'Compra AC (€600)', cost: 600, effect: (s) => ({ ...s, money: s.money - 600, reputation: s.reputation + 15 }) },
        { id: 'decline', text: 'Rifiuta (gratis, -felicità)', cost: 0, effect: (s) => ({ ...s, reputation: s.reputation - 8 }) },
      ],
    },
  };
  
  const evt = events[type];
  return {
    id: generateId(),
    type,
    day,
    title: evt.title,
    description: evt.desc,
    choices: evt.choices,
    resolved: false,
  };
};

// Storage version for migration
const STORAGE_VERSION = 1;

// Create store
export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      
      // Actions
      nextDay: () => set((state) => {
        const newDay = state.day + 1;
        const newEvents = [...state.activeEvents];
        
        // Generate new event
        const newEvent = generateDailyEvent(newDay, state);
        if (newEvent) newEvents.push(newEvent);
        
        // Age events, remove old unresolved
        const filteredEvents = newEvents.filter(e => !e.resolved && newDay - e.day < 7);
        
        // Degrade furniture condition
        const units = state.units.map(unit => {
          let newCondition = unit.condition;
          for (const furn of unit.furniture) {
            const template = getFurnitureTemplate(furn.templateId);
            if (template) newCondition = Math.max(0, newCondition - template.durability * 0.5);
          }
          const updatedUnit = { ...unit, condition: newCondition };
          return updateUnitRent(updatedUnit);
        });
        
        // Update tenant happiness based on unit quality
        const updatedUnits = units.map(unit => {
          if (!unit.tenant) return unit;
          const comfort = calculateUnitComfort(unit);
          const space = calculateUnitSpace(unit);
          const style = calculateUnitStyle(unit);
          const avgQuality = (comfort + space + style) / 3;
          let happinessChange = 0;
          if (avgQuality > 70) happinessChange = 2;
          else if (avgQuality > 50) happinessChange = 0;
          else if (avgQuality > 30) happinessChange = -2;
          else happinessChange = -5;
          
          const newHappiness = Math.max(0, Math.min(100, unit.tenant.happiness + happinessChange));
          const newTenant = { ...unit.tenant, happiness: newHappiness };
          
          // Check lease expiry
          if (newDay >= newTenant.leaseEndDay) {
            // Tenant leaves
            return { ...unit, tenant: null };
          }
          
          return { ...unit, tenant: newTenant };
        });
        
        // Collect rent automatically
        let rentCollected = 0;
        for (const unit of updatedUnits) {
          if (unit.tenant) rentCollected += unit.rent;
        }
        
        return {
          day: newDay,
          money: state.money + rentCollected,
          totalRentCollected: state.totalRentCollected + rentCollected,
          units: updatedUnits,
          activeEvents: filteredEvents,
        };
      }),
      
      buildUnit: (type, pos, floor) => {
        const state = get();
        const unitData = getUnitTypeData(type);
        
        if (!canPlaceUnit(state, type, pos, floor)) return false;
        if (state.money < unitData.buildCost) return false;
        
        const newUnit: Unit = {
          id: generateId(),
          type,
          gridPos: pos,
          size: unitData.size,
          furniture: [],
          tenant: null,
          rent: unitData.baseRent,
          baseRent: unitData.baseRent,
          condition: 100,
          floor,
        };
        
        set({
          money: state.money - unitData.buildCost,
          totalSpent: state.totalSpent + unitData.buildCost,
          units: [...state.units, newUnit],
        });
        return true;
      },
      
      removeUnit: (unitId) => set((state) => ({
        units: state.units.filter(u => u.id !== unitId),
      })),
      
      buyFurniture: (templateId) => {
        const state = get();
        const template = getFurnitureTemplate(templateId);
        if (!template || state.money < template.price) return false;
        
        const newFurn: FurnitureInstance = {
          id: generateId(),
          templateId,
          gridPos: { x: 0, y: 0 },
          rotation: 0,
          condition: 100,
        };
        
        set({
          money: state.money - template.price,
          totalSpent: state.totalSpent + template.price,
          ownedFurniture: [...state.ownedFurniture, newFurn],
        });
        return true;
      },
      
      placeFurniture: (unitId, furniture) => {
        const state = get();
        const unit = state.units.find(u => u.id === unitId);
        if (!unit) return false;
        
        const template = getFurnitureTemplate(furniture.templateId);
        if (!template) return false;
        
        // Check bounds within unit
        const { x, y } = furniture.gridPos;
        const { x: w, y: h } = template.size;
        if (x < 0 || y < 0 || x + w > unit.size.x || y + h > unit.size.y) return false;
        
        // Check overlap with existing furniture
        for (const f of unit.furniture) {
          const t = getFurnitureTemplate(f.templateId);
          if (!t) continue;
          const fx = f.gridPos.x;
          const fy = f.gridPos.y;
          const fw = t.size.x;
          const fh = t.size.y;
          if (!(x + w <= fx || fx + fw <= x || y + h <= fy || fy + fh <= y)) {
            return false;
          }
        }
        
        // Remove from owned, add to unit
        set({
          ownedFurniture: state.ownedFurniture.filter(f => f.id !== furniture.id),
          units: state.units.map(u => 
            u.id === unitId 
              ? { ...u, furniture: [...u.furniture, furniture] }
              : u
          ),
        });
        
        // Update unit rent
        const updatedUnit = state.units.find(u => u.id === unitId);
        if (updatedUnit) {
          const newUnit = updateUnitRent({ ...updatedUnit, furniture: [...updatedUnit.furniture, furniture] });
          set({
            units: state.units.map(u => u.id === unitId ? newUnit : u),
          });
        }
        
        return true;
      },
      
      removeFurniture: (unitId, furnitureId) => set((state) => {
        const unit = state.units.find(u => u.id === unitId);
        if (!unit) return state;
        
        const furniture = unit.furniture.find(f => f.id === furnitureId);
        if (!furniture) return state;
        
        return {
          ownedFurniture: [...state.ownedFurniture, furniture],
          units: state.units.map(u => 
            u.id === unitId 
              ? { ...u, furniture: u.furniture.filter(f => f.id !== furnitureId) }
              : u
          ),
        };
      }),
      
      assignTenant: (unitId, tenantId) => {
        const state = get();
        const unit = state.units.find(u => u.id === unitId);
        const tenant = state.waitingList.find(t => t.id === tenantId) || state.tenantPool.find(t => t.id === tenantId);
        if (!unit || !tenant || unit.tenant) return false;
        if (!tenantMatchesUnit(tenant, unit)) return false;
        
        set({
          units: state.units.map(u => 
            u.id === unitId ? { ...u, tenant: { ...tenant, moveInDay: state.day } } : u
          ),
          waitingList: state.waitingList.filter(t => t.id !== tenantId),
          tenantPool: state.tenantPool.filter(t => t.id !== tenantId),
          tenantsHoused: state.tenantsHoused + 1,
          maxTenantsHoused: Math.max(state.maxTenantsHoused, state.tenantsHoused + 1),
        });
        return true;
      },
      
      evictTenant: (unitId) => set((state) => ({
        units: state.units.map(u => 
          u.id === unitId ? { ...u, tenant: null } : u
        ),
      })),
      
      collectRent: () => set((state) => {
        let total = 0;
        for (const unit of state.units) {
          if (unit.tenant) total += unit.rent;
        }
        return {
          money: state.money + total,
          totalRentCollected: state.totalRentCollected + total,
        };
      }),
      
      resolveEvent: (eventId, choiceId) => set((state) => {
        const event = state.activeEvents.find(e => e.id === eventId);
        if (!event || !event.choices) return state;
        
        const choice = event.choices.find(c => c.id === choiceId);
        if (!choice) return state;
        
        let newState = { ...state };
        if (choice.cost && newState.money < choice.cost) return state;
        if (choice.cost) {
          newState = { ...newState, money: newState.money - choice.cost, totalSpent: newState.totalSpent + choice.cost };
        }
        if (choice.effect) {
          newState = choice.effect(newState);
        }
        
        return {
          ...newState,
          activeEvents: newState.activeEvents.map(e => 
            e.id === eventId ? { ...e, resolved: true, outcome: choice.text } : e
          ),
          eventHistory: [...newState.eventHistory, { ...event, resolved: true, outcome: choice.text }],
        };
      }),
      
      dismissEvent: (eventId) => set((state) => ({
        activeEvents: state.activeEvents.filter(e => e.id !== eventId),
      })),
      
      addFloor: () => set((state) => {
        if (state.floors >= 10) return state;
        const cost = 5000 * (state.floors + 1);
        if (state.money < cost) return state;
        return {
          floors: state.floors + 1,
          money: state.money - cost,
          totalSpent: state.totalSpent + cost,
        };
      }),
      
      refreshTenantPool: () => set((state) => {
        // Keep max 8 in pool, generate new ones
        const poolSize = Math.min(8, 3 + Math.floor(state.reputation / 100));
        const newTenants: Tenant[] = [];
        for (let i = 0; i < poolSize; i++) {
          newTenants.push(generateTenant(state.day, state.reputation));
        }
        return {
          tenantPool: newTenants,
          waitingList: [...state.waitingList, ...newTenants.slice(0, 3)],
        };
      }),
      
      saveGame: () => {
        const state = get();
        return {
          version: 1,
          timestamp: Date.now(),
          state: { ...state },
        };
      },
      
      loadGame: (data) => {
        if (data.version !== 1) return false;
        set({ ...data.state });
        return true;
      },
      
      resetGame: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('dream-condo-save');
        }
        set(createInitialState());
      },
      
      // Getters
      getUnitAt: (floor, x, y) => {
        const state = get();
        for (const unit of state.units) {
          if (unit.floor !== floor) continue;
          if (x >= unit.gridPos.x && x < unit.gridPos.x + unit.size.x &&
              y >= unit.gridPos.y && y < unit.gridPos.y + unit.size.y) {
            return unit;
          }
        }
        return null;
      },
      
      getValidPositions: (unitType, floor) => findValidPositions(get(), unitType, floor),
      
      getUnitComfort: (unit) => calculateUnitComfort(unit),
      getUnitStyle: (unit) => calculateUnitStyle(unit),
      getUnitSpace: (unit) => calculateUnitSpace(unit),
      
      getAffordableTenants: (unit) => {
        const state = get();
        return [...state.tenantPool, ...state.waitingList].filter(t => tenantMatchesUnit(t, unit));
      },
      getFurnitureTemplate: (id) => getFurnitureTemplate(id),
    }),
    {
      name: 'dream-condo-save',
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState: unknown, version: number) => {
        // Clear old data if version mismatch
        if (version !== STORAGE_VERSION) {
          console.log(`Storage version mismatch (v${version} -> v${STORAGE_VERSION}), clearing save`);
          return createInitialState();
        }
        return persistedState as GameState;
      },
      partialize: (state) => ({
        day: state.day,
        money: state.money,
        reputation: state.reputation,
        floors: state.floors,
        units: state.units,
        tenantPool: state.tenantPool,
        waitingList: state.waitingList,
        ownedFurniture: state.ownedFurniture,
        activeEvents: state.activeEvents,
        eventHistory: state.eventHistory,
        totalRentCollected: state.totalRentCollected,
        totalSpent: state.totalSpent,
        tenantsHoused: state.tenantsHoused,
        maxTenantsHoused: state.maxTenantsHoused,
      }),
    }
  )
);

// Initialize tenant pool on first load
if (typeof window !== 'undefined') {
  const store = useGameStore.getState();
  if (store.tenantPool.length === 0 && store.waitingList.length === 0) {
    store.refreshTenantPool();
  }
}