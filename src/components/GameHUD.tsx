/** Dream Condo Tycoon - HUD Component */

'use client';

import React from 'react';
import { useGameStore } from '@/game/systems/store';
import { formatNumber } from '@/lib/utils';

export function GameHUD() {
  const { day, money, reputation, floors, units, activeEvents, nextDay, collectRent, dismissEvent } = useGameStore();
  
  const occupiedUnits = units.filter(u => u.tenant).length;
  const totalUnits = units.length;
  const monthlyIncome = units.reduce((sum, u) => sum + (u.tenant ? u.rent : 0), 0);
  
  return (
    <div className="fixed top-0 left-0 right-0 z-20 p-3 bg-gradient-to-b from-slate-900/95 to-slate-900/0 pointer-events-none">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        {/* Top Left - Core Stats */}
        <div className="flex items-center gap-4 text-white text-sm font-mono">
          <div className="flex items-center gap-1">
            <span className="text-amber-400">📅</span>
            <span>Giorno <span className="font-bold text-amber-300">{day}</span></span>
          </div>
          <div className="flex items-center gap-1 border-l border-slate-700 pl-3">
            <span className="text-yellow-300">💰</span>
            <span className="font-bold text-yellow-200">{formatNumber(money)}</span>
            <span className="text-slate-400">/mese: +{formatNumber(monthlyIncome)}</span>
          </div>
          <div className="flex items-center gap-1 border-l border-slate-700 pl-3">
            <span className="text-purple-300">⭐</span>
            <span className="font-bold text-purple-200">{reputation}</span>
            <span className="text-slate-400">Rep</span>
          </div>
          <div className="flex items-center gap-1 border-l border-slate-700 pl-3">
            <span className="text-blue-300">🏢</span>
            <span className="font-bold">{floors}</span>
            <span className="text-slate-400">Piani</span>
          </div>
          <div className="flex items-center gap-1 border-l border-slate-700 pl-3">
            <span className="text-green-300">🏠</span>
            <span className="font-bold text-green-200">{occupiedUnits}</span>
            <span className="text-slate-400">/{totalUnits}</span>
          </div>
        </div>
        
        {/* Top Right - Actions & Events */}
        <div className="flex items-center gap-2">
          {/* Active Events Indicator */}
          {activeEvents.length > 0 && (
            <button
              onClick={() => useGameStore.getState().activeEvents[0] && null} // placeholder
              className="relative px-3 py-1.5 bg-amber-600/90 text-white text-xs font-medium rounded-full hover:bg-amber-500 transition animate-pulse"
            >
              ⚠️ {activeEvents.length} Event{activeEvents.length > 1 ? 'i' : ''}
            </button>
          )}
          
          {/* Collect Rent Button */}
          {monthlyIncome > 0 && (
            <button
              onClick={collectRent}
              className="px-3 py-1.5 bg-green-600/90 text-white text-xs font-medium rounded-full hover:bg-green-500 transition"
            >
              💵 Incassa Affitti (+{formatNumber(monthlyIncome)})
            </button>
          )}
          
          {/* Next Day Button */}
          <button
            onClick={nextDay}
            className="px-4 py-2 bg-slate-700/90 text-white text-sm font-medium rounded-lg hover:bg-slate-600 transition border border-slate-600"
          >
            🌙 Giorno Successivo
          </button>
        </div>
      </div>
      
      {/* Events Bar */}
      {activeEvents.length > 0 && (
        <div className="max-w-7xl mx-auto px-3 pb-2 pointer-events-auto">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {activeEvents.map(event => (
              <EventToast key={event.id} event={event} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventToast({ event }: { event: { id: string; title: string; description: string; choices?: Array<{ id: string; text: string; cost?: number }> } }) {
  const { resolveEvent, dismissEvent } = useGameStore();
  
  return (
    <div className="flex-shrink-0 w-80 bg-slate-800/95 border border-amber-500/50 rounded-lg p-3 shadow-lg animate-slide-in">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-amber-300 font-medium text-sm">{event.title}</h4>
        <button onClick={() => dismissEvent(event.id)} className="text-slate-400 hover:text-white text-xs">✕</button>
      </div>
      <p className="text-slate-200 text-xs mb-2">{event.description}</p>
      {event.choices && event.choices.length > 0 && (
        <div className="flex gap-1">
          {event.choices.map(choice => (
            <button
              key={choice.id}
              onClick={() => resolveEvent(event.id, choice.id)}
              className="flex-1 px-2 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600 text-white border border-slate-600"
            >
              {choice.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}