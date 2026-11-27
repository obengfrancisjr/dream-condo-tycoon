/** Dream Condo Tycoon - Main Game Scene */

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BuildingRenderer } from '@/game/systems/renderer';
import { useGameStore } from '@/game/systems/store';
import { UNIT_TYPES, type Unit, type Vec2 } from '@/game/types';
import { formatCurrency } from '@/lib/utils';

export function GameScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<BuildingRenderer | null>(null);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef(0);
  
  // Error state
  const [renderError, setRenderError] = useState<Error | null>(null);
  
  // Store selectors
  const units = useGameStore(state => state.units);
  const floors = useGameStore(state => state.floors);
  const money = useGameStore(state => state.money);
  const selectedUnitId = useGameStore(state => state.selectedUnitId);
  const previewUnit = useGameStore(state => state.previewUnit); // We'll add this to store
  
  // Local state
  const [currentFloor, setCurrentFloor] = useState(0);
  const [buildMode, setBuildMode] = useState<keyof typeof UNIT_TYPES | null>(null);
  const [furnitureMode, setFurnitureMode] = useState<{ templateId: string; unitId: string } | null>(null);
  const [hoveredCell, setHoveredCell] = useState<Vec2 | null>(null);
  const [hoveredUnit, setHoveredUnit] = useState<Unit | null>(null);
  const [validPositions, setValidPositions] = useState<Vec2[]>([]);
  
  // Initialize renderer
  useEffect(() => {
    if (!canvasRef.current) return;
    
    let renderer: BuildingRenderer | null = null;
    try {
      // Check canvas context availability first
      const testCtx = canvasRef.current.getContext('2d');
      if (!testCtx) {
        throw new Error('Canvas 2D context not available. Browser may not support Canvas API.');
      }
      
      renderer = new BuildingRenderer(canvasRef.current);
      rendererRef.current = renderer;
      console.log('BuildingRenderer initialized successfully');
    } catch (err) {
      console.error('Failed to initialize BuildingRenderer:', err);
      setRenderError(err instanceof Error ? err : new Error('Unknown renderer error'));
      return;
    }
    
    // Set up callbacks
    renderer.onUnitClick = (unit, floor) => {
      setCurrentFloor(floor);
      useGameStore.getState().setSelectedUnit(unit.id);
    };
    
    renderer.onCellHover = (floor, x, y, unit) => {
      setHoveredCell({ x, y });
      setHoveredUnit(unit);
      
      // Update preview if in build mode
      if (buildMode) {
        const valid = validPositions.some(p => p.x === x && p.y === y);
        renderer.setPreviewUnit(buildMode, { x, y }, floor, valid);
      } else if (furnitureMode && unit && unit.id === furnitureMode.unitId) {
        const template = useGameStore.getState().getFurnitureTemplate?.(furnitureMode.templateId);
        // Simplified validation
        renderer.setPreviewFurniture(furnitureMode.templateId, { x, y }, furnitureMode.unitId, true);
      } else {
        renderer.setPreviewUnit(null, { x: 0, y: 0 }, 0, false);
        renderer.setPreviewFurniture(null, { x: 0, y: 0 }, '', false);
      }
    };
    
    renderer.onEmptyCellClick = (floor, x, y) => {
      if (buildMode) {
        const valid = validPositions.some(p => p.x === x && p.y === y);
        if (valid) {
          useGameStore.getState().buildUnit(buildMode, { x, y }, floor);
          setBuildMode(null);
          renderer.setPreviewUnit(null, { x: 0, y: 0 }, 0, false);
        }
      }
    };
    
    // Listen for custom events from SidePanel
    const handleChangeFloor = (e: CustomEvent) => {
      setCurrentFloor(e.detail);
      renderer.centerOnFloor(e.detail);
    };
    
    const handleSelectBuildType = (e: CustomEvent) => {
      const { type, onClick } = e.detail;
      setBuildMode(type);
      setCurrentFloor(currentFloor); // Ensure we're on the right floor
      const positions = useGameStore.getState().getValidPositions(type, currentFloor);
      setValidPositions(positions);
    };
    
    const handleSelectFurniture = (e: CustomEvent) => {
      const { item, template, onPlace } = e.detail;
      setFurnitureMode({ templateId: template.id, unitId: item.id }); // item is actually the unit here
    };
    
    const handleRemoveFurniture = (e: CustomEvent) => {
      const { unitId, furnitureId } = e.detail;
      useGameStore.getState().removeFurniture(unitId, furnitureId);
    };
    
    window.addEventListener('change-floor', handleChangeFloor as EventListener);
    window.addEventListener('select-build-type', handleSelectBuildType as EventListener);
    window.addEventListener('select-furniture', handleSelectFurniture as EventListener);
    window.addEventListener('remove-furniture', handleRemoveFurniture as EventListener);
    
    // Animation loop
    const animate = (time: number) => {
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;
      
      if (rendererRef.current) {
        rendererRef.current.render(units, currentFloor, time);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      window.removeEventListener('change-floor', handleChangeFloor as EventListener);
      window.removeEventListener('select-build-type', handleSelectBuildType as EventListener);
      window.removeEventListener('select-furniture', handleSelectFurniture as EventListener);
      window.removeEventListener('remove-furniture', handleRemoveFurniture as EventListener);
      
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      renderer.destroy();
    };
  }, []);
  
  // Re-render when units change
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.setUnits(units);
    }
  }, [units]);
  
  // Handlers for SidePanel
  const handleBuildUnit = useCallback((type: keyof typeof UNIT_TYPES, x: number, y: number) => {
    useGameStore.getState().buildUnit(type, { x, y }, currentFloor);
  }, [currentFloor]);
  
  const handlePlaceFurniture = useCallback((unitId: string, templateId: string, x: number, y: number) => {
    useGameStore.getState().placeFurniture(unitId, {
      id: `temp-${Date.now()}`,
      templateId,
      gridPos: { x, y },
      rotation: 0,
      condition: 100,
    });
    setFurnitureMode(null);
  }, []);
  
  const handleAssignTenant = useCallback((unitId: string, tenantId: string) => {
    useGameStore.getState().assignTenant(unitId, tenantId);
  }, []);
  
  const handleBuyFurniture = useCallback((templateId: string) => {
    useGameStore.getState().buyFurniture(templateId);
  }, []);
  
  const handleAddFloor = useCallback(() => {
    useGameStore.getState().addFloor();
  }, []);
  
  const handleRefreshTenants = useCallback(() => {
    useGameStore.getState().refreshTenantPool();
  }, []);
  
  const handleSaveGame = useCallback(() => {
    const saveData = useGameStore.getState().saveGame();
    const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dream-condo-save-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);
  
  const handleLoadGame = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        useGameStore.getState().loadGame(data);
      } catch (err) {
        console.error('Failed to load save:', err);
        alert('File di salvataggio non valido');
      }
    };
    reader.readAsText(file);
  }, []);
  
  // Selected unit for side panel
  const selectedUnit = units.find(u => u.id === selectedUnitId) || null;
  
  // Show error if renderer initialization failed
  if (renderError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-950 p-8">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl text-red-400 mb-2">Errore nel rendering</h2>
          <p className="text-slate-400 mb-4">{renderError.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition"
          >
            Ricarica la pagina
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full touch-none"
        style={{ touchAction: 'none' }}
      />
      
      {/* Floor Indicator Overlay */}
      <div className="fixed bottom-4 left-4 z-10 flex items-center gap-2 bg-slate-900/80 backdrop-blur px-3 py-2 rounded-lg border border-slate-700">
        <span className="text-slate-300 text-sm">Piano:</span>
        <div className="flex gap-1">
          {Array.from({ length: floors }, (_, i) => (
            <button
              key={i}
              onClick={() => {
                setCurrentFloor(i);
                rendererRef.current?.centerOnFloor(i);
              }}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition ${
                i === currentFloor
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      
      {/* Build Mode Indicator */}
      {buildMode && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 bg-green-600/90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in">
          <span className="font-medium">Modalità Costruzione: {UNIT_TYPES[buildMode].name}</span>
          <span className="text-sm opacity-80">Clicca su una cella verde valida per costruire</span>
          <button onClick={() => setBuildMode(null)} className="ml-2 px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-sm">
            Annulla
          </button>
        </div>
      )}
      
      {/* Furniture Mode Indicator */}
      {furnitureMode && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 bg-purple-600/90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in">
          <span className="font-medium">Posiziona Arredo</span>
          <span className="text-sm opacity-80">Clicca nell'unità selezionata per posizionare</span>
          <button onClick={() => setFurnitureMode(null)} className="ml-2 px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-sm">
            Annulla
          </button>
        </div>
      )}
      
      {/* Hover Info Tooltip */}
      {hoveredCell && hoveredUnit && (
        <div className="fixed z-20 bg-slate-900/95 border border-slate-600 rounded-lg p-3 pointer-events-none text-xs">
          <div className="text-white font-medium">{UNIT_TYPES[hoveredUnit.type].name}</div>
          <div className="text-slate-400">Piano {hoveredUnit.floor + 1} · Cella ({hoveredCell.x}, {hoveredCell.y})</div>
          {hoveredUnit.tenant ? (
            <>
              <div className="text-green-400 mt-1">👤 {hoveredUnit.tenant.name} ({hoveredUnit.tenant.happiness}% 😊)</div>
              <div className="text-yellow-300">💰 {formatCurrency(hoveredUnit.rent)}/mese</div>
            </>
          ) : (
            <div className="text-slate-500 mt-1">Vuota - Affitto base: {formatCurrency(hoveredUnit.baseRent)}</div>
          )}
          <div className="text-slate-400">Condizione: {hoveredUnit.condition}%</div>
        </div>
      )}
      
      {/* Side Panel will be rendered by parent */}
    </div>
  );
}