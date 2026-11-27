/** Dream Condo Tycoon - Side Panel Component */

'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/game/systems/store';
import { UNIT_TYPES, FURNITURE_TEMPLATES, TENANT_TYPES, RARITY_COLORS, type Unit, type FurnitureTemplate, type Tenant } from '@/game/types';
import { formatCurrency, formatNumber } from '@/lib/utils';

type PanelTab = 'build' | 'furniture' | 'tenants' | 'stats';

export function SidePanel({ 
  selectedUnit, 
  currentFloor,
  onBuildUnit,
  onPlaceFurniture,
  onAssignTenant,
  onBuyFurniture,
  onAddFloor,
  onRefreshTenants,
  onSaveGame,
  onLoadGame,
  onResetGame,
}: {
  selectedUnit: Unit | null;
  currentFloor: number;
  onBuildUnit: (type: keyof typeof UNIT_TYPES, x: number, y: number) => void;
  onPlaceFurniture: (unitId: string, templateId: string, x: number, y: number) => void;
  onAssignTenant: (unitId: string, tenantId: string) => void;
  onBuyFurniture: (templateId: string) => void;
  onAddFloor: () => void;
  onRefreshTenants: () => void;
  onSaveGame: () => void;
  onLoadGame: (file: File) => void;
  onResetGame: () => void;
}) {
  const [activeTab, setActiveTab] = useState<PanelTab>('build');
  const { money, reputation, floors, units, tenantPool, waitingList, ownedFurniture, addFloor } = useGameStore();
  
  const canAddFloor = floors < 10 && money >= 5000 * (floors + 1);
  const nextFloorCost = 5000 * (floors + 1);
  
  return (
    <div className="fixed right-0 top-0 bottom-0 z-20 w-80 bg-slate-900/98 border-l border-slate-700 flex flex-col overflow-hidden">
      {/* Tab Bar */}
      <div className="flex border-b border-slate-700 bg-slate-800/50 px-1 py-1">
        {([
          { id: 'build', label: '🏗️ Costruisci', short: 'Costruisci' },
          { id: 'furniture', label: '🛋️ Arredi', short: 'Arredi' },
          { id: 'tenants', label: '👥 Inquilini', short: 'Inquilini' },
          { id: 'stats', label: '📊 Statistiche', short: 'Stats' },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-2 py-1.5 text-xs font-medium rounded transition ${
              activeTab === tab.id
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
            }`}
          >
            {tab.short}
          </button>
        ))}
      </div>
      
      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeTab === 'build' && (
          <BuildTab 
            money={money} 
            floors={floors} 
            currentFloor={currentFloor}
            onBuildUnit={onBuildUnit}
            onAddFloor={onAddFloor}
            canAddFloor={canAddFloor}
            nextFloorCost={nextFloorCost}
          />
        )}
        
        {activeTab === 'furniture' && (
          <FurnitureTab 
            money={money}
            ownedFurniture={ownedFurniture}
            selectedUnit={selectedUnit}
            onBuyFurniture={onBuyFurniture}
            onPlaceFurniture={onPlaceFurniture}
          />
        )}
        
        {activeTab === 'tenants' && (
          <TenantsTab 
            tenantPool={tenantPool}
            waitingList={waitingList}
            selectedUnit={selectedUnit}
            onAssignTenant={onAssignTenant}
            onRefreshTenants={onRefreshTenants}
          />
        )}
        
        {activeTab === 'stats' && (
          <StatsTab 
            units={units}
            reputation={reputation}
            onSaveGame={onSaveGame}
            onLoadGame={onLoadGame}
          />
        )}
      </div>
      
      {/* Bottom Actions */}
      <div className="p-3 border-t border-slate-700 bg-slate-800/50 space-y-2">
        <button
          onClick={onSaveGame}
          className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition"
        >
          💾 Salva Partita
        </button>
        <input
          type="file"
          accept=".json"
          onChange={(e) => e.target.files?.[0] && onLoadGame(e.target.files[0])}
          className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition cursor-pointer"
          style={{ color: 'transparent' }}
        />
        <button
          onClick={() => {
            if (confirm('Sei sicuro di voler resettare la partita? Tutti i progressi andranno persi.')) {
              onResetGame();
            }
          }}
          className="w-full px-3 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition"
        >
          🔄 Resetta Partita
        </button>
      </div>
    </div>
  );
}

// Build Tab
function BuildTab({ 
  money, 
  floors, 
  currentFloor,
  onBuildUnit,
  onAddFloor,
  canAddFloor,
  nextFloorCost,
}: {
  money: number;
  floors: number;
  currentFloor: number;
  onBuildUnit: (type: keyof typeof UNIT_TYPES, x: number, y: number) => void;
  onAddFloor: () => void;
  canAddFloor: boolean;
  nextFloorCost: number;
}) {
  return (
    <div className="space-y-4">
      {/* Floor Selector */}
      <div className="bg-slate-800/50 rounded-lg p-3">
        <h3 className="text-white font-medium mb-2">Piano Corrente: {currentFloor + 1}° / {floors}</h3>
        <div className="flex gap-1 overflow-x-auto pb-1">
          {Array.from({ length: floors }, (_, i) => (
            <button
              key={i}
              onClick={() => window.dispatchEvent(new CustomEvent('change-floor', { detail: i }))}
              className={`flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-full transition ${
                i === currentFloor
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {i + 1}°
            </button>
          ))}
        </div>
      </div>
      
      {/* Unit Types */}
      <div>
        <h3 className="text-white font-medium mb-2">Tipologie Unità</h3>
        <div className="space-y-2">
          {(Object.entries(UNIT_TYPES) as [keyof typeof UNIT_TYPES, typeof UNIT_TYPES[keyof typeof UNIT_TYPES]][]).map(([type, data]) => (
            <UnitTypeCard 
              key={type}
              type={type}
              data={data}
              money={money}
              onClick={(x, y) => onBuildUnit(type, x, y)}
            />
          ))}
        </div>
      </div>
      
      {/* Add Floor */}
      <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
        <button
          onClick={onAddFloor}
          disabled={!canAddFloor}
          className="w-full px-3 py-2 rounded-lg font-medium transition text-sm flex items-center justify-center gap-2
            disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: canAddFloor ? '#1e3a5f' : '#374151' }}
        >
          <span>➕ Aggiungi Piano</span>
          <span className="text-xs opacity-75">({formatCurrency(nextFloorCost)})</span>
          {!canAddFloor && floors >= 10 && <span className="text-xs text-amber-400">(Massimo raggiunto)</span>}
          {!canAddFloor && floors < 10 && <span className="text-xs text-red-400">(Fondi insufficienti)</span>}
        </button>
        <p className="text-xs text-slate-400 text-center mt-1">Massimo 10 piani</p>
      </div>
    </div>
  );
}

function UnitTypeCard({ type, data, money, onClick }: { 
  type: keyof typeof UNIT_TYPES; 
  data: typeof UNIT_TYPES[keyof typeof UNIT_TYPES]; 
  money: number;
  onClick: (x: number, y: number) => void;
}) {
  const affordable = money >= data.buildCost;
  
  return (
    <button
      onClick={() => window.dispatchEvent(new CustomEvent('select-build-type', { detail: { type, onClick } }))}
      disabled={!affordable}
      className={`w-full p-3 rounded-lg border transition text-left relative overflow-hidden
        ${affordable 
          ? 'bg-slate-800 hover:bg-slate-700 border-slate-600' 
          : 'bg-slate-800/50 border-slate-700 opacity-60 cursor-not-allowed'
        }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded bg-slate-700 flex items-center justify-center text-2xl">
          {type === 'studio' ? '🏠' : type === 'one_bed' ? '🏡' : '🏰'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-white truncate">{data.name}</div>
          <div className="text-xs text-slate-400">{data.size.x}×{data.size.y} celle · Comfort min: {data.minComfort} · Spazio min: {data.minSpace}</div>
        </div>
        <div className="text-right">
          <div className="font-bold text-yellow-300">{formatCurrency(data.buildCost)}</div>
          <div className="text-xs text-green-400">Affitto base: {formatCurrency(data.baseRent)}/mese</div>
        </div>
      </div>
      {!affordable && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-xs text-red-400 pointer-events-none">
          Fondi insufficienti
        </div>
      )}
    </button>
  );
}

// Furniture Tab
function FurnitureTab({ 
  money, 
  ownedFurniture, 
  selectedUnit,
  onBuyFurniture,
  onPlaceFurniture,
}: {
  money: number;
  ownedFurniture: Array<{ id: string; templateId: string; gridPos: { x: number; y: number }; rotation: number; condition: number }>;
  selectedUnit: Unit | null;
  onBuyFurniture: (templateId: string) => void;
  onPlaceFurniture: (unitId: string, templateId: string, x: number, y: number) => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const categories = ['all', 'bed', 'sofa', 'table', 'kitchen', 'bath', 'appliance', 'decor'] as const;
  
  const filteredFurniture = categoryFilter === 'all' 
    ? FURNITURE_TEMPLATES 
    : FURNITURE_TEMPLATES.filter(f => f.category === categoryFilter);
  
  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`flex-shrink-0 px-2 py-1 text-xs rounded-full transition ${
              categoryFilter === cat
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {cat === 'all' ? 'Tutti' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>
      
      {/* Shop */}
      <div>
        <h3 className="text-white font-medium mb-2 flex items-center justify-between">
          <span>Negozio Arredi</span>
          <span className="text-yellow-300 text-sm">💰 {formatCurrency(money)}</span>
        </h3>
        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
          {filteredFurniture.map(template => (
            <FurnitureShopCard 
              key={template.id} 
              template={template} 
              money={money}
              onBuy={onBuyFurniture}
            />
          ))}
        </div>
      </div>
      
      {/* Owned Furniture */}
      {ownedFurniture.length > 0 && (
        <div>
          <h3 className="text-white font-medium mb-2">In Magazzino ({ownedFurniture.length})</h3>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {ownedFurniture.map(item => {
              const template = FURNITURE_TEMPLATES.find(f => f.id === item.templateId);
              if (!template) return null;
              return (
                <OwnedFurnitureCard 
                  key={item.id} 
                  item={item} 
                  template={template}
                  selectedUnit={selectedUnit}
                  onPlace={onPlaceFurniture}
                />
              );
            })}
          </div>
        </div>
      )}
      
      {/* Selected Unit Furniture */}
      {selectedUnit && selectedUnit.furniture.length > 0 && (
        <div>
          <h3 className="text-white font-medium mb-2">Arredi in {UNIT_TYPES[selectedUnit.type].name} #{selectedUnit.id.slice(-4)}</h3>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {selectedUnit.furniture.map(item => {
              const template = FURNITURE_TEMPLATES.find(f => f.id === item.templateId);
              if (!template) return null;
              return (
                <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-800 rounded text-xs">
                  <span className="w-8 h-8 rounded bg-slate-700 flex-shrink-0">{template.category[0].toUpperCase()}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white truncate">{template.name}</div>
                    <div className="text-slate-400">Condizione: {item.condition}%</div>
                  </div>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('remove-furniture', { detail: { unitId: selectedUnit.id, furnitureId: item.id } }))}
                    className="text-red-400 hover:text-red-300 text-sm px-2"
                  >
                    🗑️
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function FurnitureShopCard({ template, money, onBuy }: { 
  template: FurnitureTemplate; 
  money: number; 
  onBuy: (templateId: string) => void;
}) {
  const affordable = money >= template.price;
  const rarityColor = RARITY_COLORS[template.rarity];
  
  return (
    <button
      onClick={() => affordable && onBuy(template.id)}
      disabled={!affordable}
      className={`p-2 rounded-lg border transition text-left relative
        ${affordable ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-800/50 opacity-60 cursor-not-allowed'}
        border-l-3`
      }
      style={{ borderLeftColor: rarityColor }}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-xs font-bold" style={{ color: rarityColor }}>
          {template.category[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-white truncate">{template.name}</div>
          <div className="text-xs text-slate-400">{template.size.x}×{template.size.y} · C:{template.comfort} S:{template.style} D:{template.durability}</div>
        </div>
        <div className="text-right">
          <div className="font-bold text-yellow-300 text-sm">{formatCurrency(template.price)}</div>
          <div className="text-xs" style={{ color: rarityColor }}>{template.rarity}</div>
        </div>
      </div>
    </button>
  );
}

function OwnedFurnitureCard({ item, template, selectedUnit, onPlace }: { 
  item: { id: string; templateId: string; gridPos: { x: number; y: number }; rotation: number; condition: number };
  template: FurnitureTemplate;
  selectedUnit: Unit | null;
  onPlace: (unitId: string, templateId: string, x: number, y: number) => void;
}) {
  const canPlace = selectedUnit !== null;
  const rarityColor = RARITY_COLORS[template.rarity];
  
  return (
    <button
      onClick={() => canPlace && window.dispatchEvent(new CustomEvent('select-furniture', { detail: { item, template, onPlace } }))}
      disabled={!canPlace}
      className={`p-2 rounded-lg border transition text-left relative border-l-3
        ${canPlace ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-800/50 opacity-60 cursor-not-allowed'}
      `}
      style={{ borderLeftColor: rarityColor }}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-xs font-bold" style={{ color: rarityColor }}>
          {template.category[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-white truncate">{template.name}</div>
          <div className="text-xs text-slate-400">Condizione: {item.condition}%</div>
        </div>
      </div>
    </button>
  );
}

// Tenants Tab
function TenantsTab({ 
  tenantPool, 
  waitingList, 
  selectedUnit,
  onAssignTenant,
  onRefreshTenants,
}: {
  tenantPool: Tenant[];
  waitingList: Tenant[];
  selectedUnit: Unit | null;
  onAssignTenant: (unitId: string, tenantId: string) => void;
  onRefreshTenants: () => void;
}) {
  const allTenants = [...waitingList, ...tenantPool];
  
  return (
    <div className="space-y-4">
      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onRefreshTenants}
          className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
        >
          🔄 Aggiorna Pool
        </button>
      </div>
      
      {/* Waiting List */}
      {waitingList.length > 0 && (
        <div>
          <h3 className="text-white font-medium mb-2 flex items-center gap-2">
            <span>📋 In Attesa ({waitingList.length})</span>
            <span className="text-green-400 text-xs">Pronti a firmare</span>
          </h3>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {waitingList.map(tenant => (
              <TenantCard 
                key={tenant.id} 
                tenant={tenant} 
                selectedUnit={selectedUnit}
                onAssign={onAssignTenant}
                isWaiting={true}
              />
            ))}
          </div>
        </div>
      )}
      
      {/* Pool */}
      <div>
        <h3 className="text-white font-medium mb-2">Pool Inquilini ({tenantPool.length})</h3>
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {tenantPool.map(tenant => (
            <TenantCard 
              key={tenant.id} 
              tenant={tenant} 
              selectedUnit={selectedUnit}
              onAssign={onAssignTenant}
              isWaiting={false}
            />
          ))}
        </div>
      </div>
      
      {allTenants.length === 0 && (
        <div className="text-center py-8 text-slate-500 text-sm">
          Nessun inquilino disponibile.<br />Clicca "Aggiorna Pool" per generarne di nuovi.
        </div>
      )}
    </div>
  );
}

function TenantCard({ tenant, selectedUnit, onAssign, isWaiting }: { 
  tenant: Tenant; 
  selectedUnit: Unit | null; 
  onAssign: (unitId: string, tenantId: string) => void;
  isWaiting: boolean;
}) {
  const typeData = TENANT_TYPES[tenant.type];
  const canAssign = selectedUnit !== null && !selectedUnit.tenant;
  const typeColors: Record<string, string> = {
    single: '#ff6b6b',
    couple: '#ffd93d',
    family: '#6bcb77',
    senior: '#a8d0e6',
  };
  
  return (
    <div className="p-2 bg-slate-800 rounded-lg border border-slate-700 transition hover:border-slate-600">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: typeColors[tenant.type] }}>
          {tenant.type[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-white text-sm">
            <span className="font-medium truncate">{tenant.name}</span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-slate-700">{typeData.name}</span>
            {isWaiting && <span className="text-xs px-1.5 py-0.5 rounded bg-green-600/80 text-green-100 animate-pulse">⏳</span>}
          </div>
          <div className="text-xs text-slate-400 flex gap-3">
            <span>💰 {formatCurrency(tenant.income)}/mese</span>
            <span>😊 {tenant.happiness}%</span>
            <span>🏷️ {formatCurrency(Math.round(tenant.income * 0.35))} max affitto</span>
          </div>
        </div>
      </div>
      <div className="mt-1 flex gap-1">
        <button
          onClick={() => canAssign && onAssign(selectedUnit!.id, tenant.id)}
          disabled={!canAssign}
          className={`flex-1 px-2 py-1 text-xs rounded transition ${canAssign ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
        >
          {isWaiting ? 'Assegna' : 'Invita'}
        </button>
      </div>
    </div>
  );
}

// Stats Tab
function StatsTab({ units, reputation, onSaveGame, onLoadGame }: { 
  units: Unit[]; 
  reputation: number;
  onSaveGame: () => void;
  onLoadGame: (file: File) => void;
}) {
  const occupiedUnits = units.filter(u => u.tenant).length;
  const totalRent = units.reduce((sum, u) => sum + (u.tenant ? u.rent : 0), 0);
  const avgCondition = units.length > 0 ? units.reduce((sum, u) => sum + u.condition, 0) / units.length : 100;
  const tenantTypes = units.filter(u => u.tenant).reduce((acc, u) => {
    acc[u.tenant!.type] = (acc[u.tenant!.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return (
    <div className="space-y-4">
      {/* Reputation Progress */}
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-white font-medium">⭐ Reputazione</h3>
          <span className="text-purple-300 font-bold">{reputation}</span>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, reputation / 10)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>0</span>
          <span>500</span>
          <span>1000+</span>
        </div>
        <p className="text-xs text-slate-500 mt-2">Sblocca nuovi arredi, tipi inquilini e eventi speciali</p>
      </div>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard label="Unità Totali" value={units.length} icon="🏠" color="blue" />
        <StatCard label="Occupate" value={occupiedUnits} icon="✅" color="green" />
        <StatCard label="Affitto Mensile" value={formatCurrency(totalRent)} icon="💰" color="yellow" />
        <StatCard label="Condizione Media" value={`${Math.round(avgCondition)}%`} icon="🔧" color="orange" />
      </div>
      
      {/* Tenant Distribution */}
      <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
        <h4 className="text-white font-medium mb-2">Distribuzione Inquilini</h4>
        <div className="space-y-2">
          {(Object.entries(TENANT_TYPES) as [string, typeof TENANT_TYPES[string]][]).map(([type, data]) => {
            const count = tenantTypes[type] || 0;
            return (
              <div key={type} className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: { single: '#ff6b6b', couple: '#ffd93d', family: '#6bcb77', senior: '#a8d0e6' }[type] }}>
                  {type[0].toUpperCase()}
                </div>
                <span className="text-slate-300 text-sm flex-1">{data.name}</span>
                <span className="font-bold text-white">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Unit Details */}
      {units.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-3 border border-slate-700 max-h-64 overflow-y-auto">
          <h4 className="text-white font-medium mb-2">Dettaglio Unità</h4>
          <div className="space-y-1 text-xs">
            {units.map(unit => (
              <div key={unit.id} className="flex items-center justify-between p-2 bg-slate-700/50 rounded">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-400">#{unit.id.slice(-4)}</span>
                  <span className="font-medium text-white truncate">{UNIT_TYPES[unit.type].name}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-slate-600">{unit.floor + 1}°P</span>
                </div>
                <div className="flex items-center gap-3 text-right">
                  {unit.tenant ? (
                    <>
                      <span className="text-green-400">😊 {unit.tenant.happiness}%</span>
                      <span className="text-yellow-300 font-medium">{formatCurrency(unit.rent)}</span>
                    </>
                  ) : (
                    <span className="text-slate-500">Vuota</span>
                  )}
                  <span className={`text-xs ${unit.condition > 60 ? 'text-green-400' : unit.condition > 30 ? 'text-yellow-400' : 'text-red-400'}`}>
                    🔧 {unit.condition}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-600/20 border-blue-500/30 text-blue-300',
    green: 'bg-green-600/20 border-green-500/30 text-green-300',
    yellow: 'bg-yellow-600/20 border-yellow-500/30 text-yellow-300',
    orange: 'bg-orange-600/20 border-orange-500/30 text-orange-300',
  };
  
  return (
    <div className={`p-3 rounded-lg border ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-slate-400">{label}</span>
      </div>
      <div className="font-bold text-white text-lg">{value}</div>
    </div>
  );
}