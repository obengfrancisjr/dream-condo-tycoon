/** Dream Condo Tycoon - Canvas Renderer */

import type { Unit, FurnitureInstance, Vec2, FurnitureTemplate, Tenant, UnitType } from '@/game/types';
import { GRID_CELL_SIZE, GRID_WIDTH, GRID_HEIGHT_PER_FLOOR, UNIT_TYPES, FURNITURE_TEMPLATES, RARITY_COLORS } from '@/game/types';

// Simple sprite cache using colored rectangles (placeholder for pixel art)
const spriteCache = new Map<string, HTMLCanvasElement>();

function getSprite(key: string, size: Vec2, color: string): HTMLCanvasElement {
  if (spriteCache.has(key)) return spriteCache.get(key)!;
  
  const canvas = document.createElement('canvas');
  canvas.width = size.x * GRID_CELL_SIZE;
  canvas.height = size.y * GRID_CELL_SIZE;
  const ctx = canvas.getContext('2d')!;
  
  // Draw base
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Add simple pattern/detail
  ctx.strokeStyle = 'rgba(0,0,0,0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < size.x; x++) {
    for (let y = 0; y < size.y; y++) {
      ctx.strokeRect(x * GRID_CELL_SIZE, y * GRID_CELL_SIZE, GRID_CELL_SIZE, GRID_CELL_SIZE);
    }
  }
  
  // Add label
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(key, canvas.width / 2, canvas.height / 2);
  
  spriteCache.set(key, canvas);
  return canvas;
}

function getFurnitureSprite(template: FurnitureTemplate): HTMLCanvasElement {
  const colorMap: Record<string, string> = {
    bed: '#8b5e3c',
    sofa: '#6b4f3d',
    table: '#a08d7a',
    kitchen: '#c9b896',
    bath: '#87ceeb',
    appliance: '#b0b0b0',
    decor: '#d4a574',
  };
  return getSprite(template.spriteKey, template.size, colorMap[template.category] || '#888');
}

function getUnitSprite(type: UnitType): HTMLCanvasElement {
  const colors: Record<UnitType, string> = {
    studio: '#e8d5b7',
    one_bed: '#d4c4a8',
    penthouse: '#f5e6cc',
  };
  return getSprite(UNIT_TYPES[type].spriteKey, UNIT_TYPES[type].size, colors[type]);
}

function getTenantSprite(tenant: Tenant): HTMLCanvasElement {
  const colors: Record<string, string> = {
    single: '#ff6b6b',
    couple: '#ffd93d',
    family: '#6bcb77',
    senior: '#a8d0e6',
  };
  const canvas = document.createElement('canvas');
  canvas.width = GRID_CELL_SIZE;
  canvas.height = GRID_CELL_SIZE;
  const ctx = canvas.getContext('2d')!;
  
  // Body
  ctx.fillStyle = colors[tenant.type] || '#ff6b6b';
  ctx.beginPath();
  ctx.arc(GRID_CELL_SIZE / 2, GRID_CELL_SIZE / 2, GRID_CELL_SIZE / 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Face (simple)
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(GRID_CELL_SIZE / 2 - 3, GRID_CELL_SIZE / 2 - 2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(GRID_CELL_SIZE / 2 + 3, GRID_CELL_SIZE / 2 - 2, 2, 0, Math.PI * 2);
  ctx.fill();
  
  return canvas;
}

// Color helpers
function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function lerpColor(a: string, colorB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(colorB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export class BuildingRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offsetX: number = 0;
  private offsetY: number = 0;
  private scale: number = 1;
  private targetScale: number = 1;
  private dragStart: Vec2 | null = null;
  private lastDrag: Vec2 | null = null;
  private selectedUnitId: string | null = null;
  private hoveredCell: Vec2 | null = null;
  private hoveredFloor: number = 0;
  private previewUnit: { type: UnitType; pos: Vec2; floor: number; valid: boolean } | null = null;
  private previewFurniture: { templateId: string; pos: Vec2; unitId: string; valid: boolean } | null = null;
  private animationTime: number = 0;
  
  // Callbacks
  onUnitClick: ((unit: Unit, floor: number) => void) | null = null;
  onCellHover: ((floor: number, x: number, y: number, unit: Unit | null) => void) | null = null;
  onEmptyCellClick: ((floor: number, x: number, y: number) => void) | null = null;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');
    this.ctx = ctx;
    
    this.setupEventListeners();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  
  private setupEventListeners() {
    // Mouse/Touch events
    this.canvas.addEventListener('mousedown', this.handlePointerDown.bind(this));
    this.canvas.addEventListener('mousemove', this.handlePointerMove.bind(this));
    this.canvas.addEventListener('mouseup', this.handlePointerUp.bind(this));
    this.canvas.addEventListener('mouseleave', this.handlePointerUp.bind(this));
    this.canvas.addEventListener('wheel', this.handleWheel.bind(this), { passive: false });
    
    this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    
    // Context menu
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  
  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
  }
  
  private getPointerPos(e: MouseEvent | Touch): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / this.scale + this.offsetX,
      y: (e.clientY - rect.top) / this.scale + this.offsetY,
    };
  }
  
  private handlePointerDown(e: MouseEvent) {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      // Middle click or Alt+Left = pan
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.lastDrag = { x: e.clientX, y: e.clientY };
      this.canvas.style.cursor = 'grabbing';
      e.preventDefault();
      return;
    }
    
    if (e.button === 0) {
      const pos = this.getPointerPos(e);
      this.handleClick(pos.x, pos.y);
    }
  }
  
  private handlePointerMove(e: MouseEvent) {
    const pos = this.getPointerPos(e);
    this.updateHover(pos.x, pos.y);
    
    if (this.dragStart && this.lastDrag) {
      const dx = (e.clientX - this.lastDrag.x) / this.scale;
      const dy = (e.clientY - this.lastDrag.y) / this.scale;
      this.offsetX -= dx;
      this.offsetY -= dy;
      this.lastDrag = { x: e.clientX, y: e.clientY };
      this.clampOffset();
    }
  }
  
  private handlePointerUp() {
    this.dragStart = null;
    this.lastDrag = null;
    this.canvas.style.cursor = 'default';
  }
  
  private pinchStartDist: number = 0;
  private pinchStartScale: number = 1;
  
  private handleTouchStart(e: TouchEvent) {
    e.preventDefault();
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      this.dragStart = { x: touch.clientX, y: touch.clientY };
      this.lastDrag = { x: touch.clientX, y: touch.clientY };
    } else if (e.touches.length === 2) {
      // Pinch zoom - store initial distance and scale
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      this.pinchStartDist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      this.pinchStartScale = this.targetScale;
      this.dragStart = { x: (touch1.clientX + touch2.clientX) / 2, y: (touch1.clientY + touch2.clientY) / 2 };
      this.lastDrag = { x: this.dragStart.x, y: this.dragStart.y };
    }
  }
  
  private handleTouchMove(e: TouchEvent) {
    e.preventDefault();
    if (e.touches.length === 1 && this.dragStart && this.lastDrag && this.pinchStartDist === 0) {
      // Single finger drag (pan)
      const touch = e.touches[0];
      const dx = (touch.clientX - this.lastDrag.x) / this.scale;
      const dy = (touch.clientY - this.lastDrag.y) / this.scale;
      this.offsetX -= dx;
      this.offsetY -= dy;
      this.lastDrag = { x: touch.clientX, y: touch.clientY };
      this.clampOffset();
      
      const pos = this.getPointerPos(touch);
      this.updateHover(pos.x, pos.y);
    } else if (e.touches.length === 2) {
      // Pinch zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      
      if (this.pinchStartDist > 0) {
        const scaleFactor = dist / this.pinchStartDist;
        this.targetScale = Math.max(0.3, Math.min(3, this.pinchStartScale * scaleFactor));
      }
      
      // Update center point for panning during pinch
      this.lastDrag = { x: (touch1.clientX + touch2.clientX) / 2, y: (touch1.clientY + touch2.clientY) / 2 };
    }
  }
  
  private handleTouchEnd(e: TouchEvent) {
    if (e.touches.length === 0 && this.dragStart && this.lastDrag) {
      // Tap detection (only if not a pinch zoom)
      if (this.pinchStartDist === 0) {
        const dx = Math.abs(this.lastDrag.x - this.dragStart.x);
        const dy = Math.abs(this.lastDrag.y - this.dragStart.y);
        if (dx < 10 && dy < 10) {
          const pos = this.getPointerPos(this.lastDrag);
          this.handleClick(pos.x, pos.y);
        }
      }
    }
    // Reset pinch state when less than 2 touches
    if (e.touches.length < 2) {
      this.pinchStartDist = 0;
    }
    if (e.touches.length === 0) {
      this.dragStart = null;
      this.lastDrag = null;
    }
  }
  
  private handleWheel(e: WheelEvent) {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    this.targetScale = Math.max(0.3, Math.min(3, this.targetScale * zoomFactor));
    
    // Zoom towards mouse position
    const worldX = mouseX / this.scale + this.offsetX;
    const worldY = mouseY / this.scale + this.offsetY;
    this.offsetX = worldX - mouseX / (this.scale * zoomFactor);
    this.offsetY = worldY - mouseY / (this.scale * zoomFactor);
    this.clampOffset();
  }
  
  private clampOffset() {
    const maxOffsetX = GRID_WIDTH * GRID_CELL_SIZE - this.canvas.width / this.scale;
    const maxOffsetY = GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE * 10 - this.canvas.height / this.scale; // 10 floors max
    this.offsetX = Math.max(0, Math.min(this.offsetX, Math.max(0, maxOffsetX)));
    this.offsetY = Math.max(0, Math.min(this.offsetY, Math.max(0, maxOffsetY)));
  }
  
  private handleClick(worldX: number, worldY: number) {
    const floor = Math.floor(worldY / (GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE));
    const yInFloor = worldY % (GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE);
    const gridX = Math.floor(worldX / GRID_CELL_SIZE);
    const gridY = Math.floor(yInFloor / GRID_CELL_SIZE);
    
    if (floor < 0 || floor >= 10 || gridX < 0 || gridX >= GRID_WIDTH || gridY < 0 || gridY >= GRID_HEIGHT_PER_FLOOR) return;
    
    const unit = this.getUnitAt(floor, gridX, gridY);
    if (unit) {
      this.selectedUnitId = unit.id;
      this.onUnitClick?.(unit, floor);
    } else {
      this.selectedUnitId = null;
      this.onEmptyCellClick?.(floor, gridX, gridY);
    }
  }
  
  private updateHover(worldX: number, worldY: number) {
    const floor = Math.floor(worldY / (GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE));
    const yInFloor = worldY % (GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE);
    const gridX = Math.floor(worldX / GRID_CELL_SIZE);
    const gridY = Math.floor(yInFloor / GRID_CELL_SIZE);
    
    const newHovered = { x: gridX, y: gridY };
    const newFloor = floor;
    
    if (this.hoveredCell?.x !== newHovered.x || this.hoveredCell?.y !== newHovered.y || this.hoveredFloor !== newFloor) {
      this.hoveredCell = newHovered;
      this.hoveredFloor = newFloor;
      
      const unit = this.getUnitAt(floor, gridX, gridY);
      this.onCellHover?.(floor, gridX, gridY, unit);
    }
  }
  
  getUnitAt(floor: number, x: number, y: number): Unit | null {
    // This will be set from outside via setUnits
    return null;
  }
  
  // Public API
  setUnits(units: Unit[]) {
    // Store units for hit testing
    this.units = units;
  }
  
  private units: Unit[] = [];
  
  getUnitAt(floor: number, x: number, y: number): Unit | null {
    for (const unit of this.units) {
      if (unit.floor !== floor) continue;
      if (x >= unit.gridPos.x && x < unit.gridPos.x + unit.size.x &&
          y >= unit.gridPos.y && y < unit.gridPos.y + unit.size.y) {
        return unit;
      }
    }
    return null;
  }
  
  setPreviewUnit(type: UnitType | null, pos: Vec2, floor: number, valid: boolean) {
    if (type) {
      this.previewUnit = { type, pos, floor, valid };
    } else {
      this.previewUnit = null;
    }
  }
  
  setPreviewFurniture(templateId: string | null, pos: Vec2, unitId: string, valid: boolean) {
    if (templateId) {
      this.previewFurniture = { templateId, pos, unitId, valid };
    } else {
      this.previewFurniture = null;
    }
  }
  
  setSelectedUnit(id: string | null) {
    this.selectedUnitId = id;
  }
  
  // Main render loop
  render(units: Unit[], currentFloor: number, time: number) {
    this.units = units;
    this.animationTime = time;
    
    // Smooth scale interpolation
    this.scale += (this.targetScale - this.scale) * 0.15;
    
    const ctx = this.ctx;
    const width = this.canvas.width / window.devicePixelRatio;
    const height = this.canvas.height / window.devicePixelRatio;
    
    // Clear
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    
    // Apply transform
    ctx.translate(-this.offsetX * this.scale, -this.offsetY * this.scale);
    ctx.scale(this.scale, this.scale);
    
    // Draw all floors
    for (let floor = 0; floor < 10; floor++) {
      const floorY = floor * GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE;
      const isCurrentFloor = floor === currentFloor;
      
      // Floor background
      this.drawFloorBackground(ctx, floor, floorY, isCurrentFloor);
      
      // Grid lines
      this.drawGrid(ctx, floor, floorY, isCurrentFloor);
      
      // Units on this floor
      for (const unit of units) {
        if (unit.floor !== floor) continue;
        this.drawUnit(ctx, unit, floorY, isCurrentFloor);
      }
    }
    
    // Preview unit
    if (this.previewUnit) {
      this.drawPreviewUnit(ctx);
    }
    
    // Preview furniture
    if (this.previewFurniture) {
      this.drawPreviewFurniture(ctx);
    }
    
    // Hover highlight
    if (this.hoveredCell && this.hoveredFloor === currentFloor) {
      this.drawHoverHighlight(ctx, this.hoveredFloor);
    }
  }
  
  private drawFloorBackground(ctx: CanvasRenderingContext2D, floor: number, floorY: number, isCurrent: boolean) {
    const floorColors = [
      '#f5f0e8', '#ede6dc', '#e5ddd0', '#ddd5c4', '#d5cdb8',
      '#cdc5ac', '#c5bda0', '#bdb594', '#b5ad88', '#ad957c'
    ];
    
    ctx.fillStyle = isCurrent ? floorColors[floor] : lerpColor(floorColors[floor], '#ffffff', 0.3);
    ctx.fillRect(0, floorY, GRID_WIDTH * GRID_CELL_SIZE, GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE);
    
    // Floor label
    ctx.fillStyle = isCurrent ? '#333' : '#999';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${floor + 1}° Piano`, 8, floorY + 20);
    
    // Floor separator line
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(GRID_WIDTH * GRID_CELL_SIZE, floorY);
    ctx.stroke();
  }
  
  private drawGrid(ctx: CanvasRenderingContext2D, floor: number, floorY: number, isCurrent: boolean) {
    ctx.strokeStyle = isCurrent ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.04)';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x <= GRID_WIDTH; x++) {
      const px = x * GRID_CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(px, floorY);
      ctx.lineTo(px, floorY + GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= GRID_HEIGHT_PER_FLOOR; y++) {
      const py = floorY + y * GRID_CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(GRID_WIDTH * GRID_CELL_SIZE, py);
      ctx.stroke();
    }
  }
  
  private drawUnit(ctx: CanvasRenderingContext2D, unit: Unit, floorY: number, isCurrentFloor: boolean) {
    const x = unit.gridPos.x * GRID_CELL_SIZE;
    const y = floorY + unit.gridPos.y * GRID_CELL_SIZE;
    const w = unit.size.x * GRID_CELL_SIZE;
    const h = unit.size.y * GRID_CELL_SIZE;
    
    // Unit background (floor texture)
    const unitSprite = getUnitSprite(unit.type);
    ctx.drawImage(unitSprite, x, y, w, h);
    
    // Unit border
    const isSelected = this.selectedUnitId === unit.id;
    ctx.strokeStyle = isSelected ? '#3b82f6' : (unit.tenant ? '#22c55e' : '#9ca3af');
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    
    // Condition indicator (top bar)
    const condWidth = (w - 4) * (unit.condition / 100);
    ctx.fillStyle = unit.condition > 60 ? '#22c55e' : unit.condition > 30 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(x + 2, y + 2, condWidth, 3);
    
    // Furniture
    for (const furn of unit.furniture) {
      const template = FURNITURE_TEMPLATES.find(f => f.id === furn.templateId);
      if (!template) continue;
      
      const fx = x + furn.gridPos.x * GRID_CELL_SIZE;
      const fy = y + furn.gridPos.y * GRID_CELL_SIZE;
      const fw = template.size.x * GRID_CELL_SIZE;
      const fh = template.size.y * GRID_CELL_SIZE;
      
      const sprite = getFurnitureSprite(template);
      ctx.globalAlpha = furn.condition / 100;
      ctx.drawImage(sprite, fx, fy, fw, fh);
      ctx.globalAlpha = 1;
    }
    
    // Tenant
    if (unit.tenant) {
      const tenant = unit.tenant;
      const tx = x + w / 2 - GRID_CELL_SIZE / 2;
      const ty = y + h - GRID_CELL_SIZE - 4;
      
      // Bounce animation
      const bounce = Math.sin(this.animationTime * 0.003 + unit.id.charCodeAt(0)) * 2;
      const sprite = getTenantSprite(tenant);
      ctx.drawImage(sprite, tx, ty + bounce, GRID_CELL_SIZE, GRID_CELL_SIZE);
      
      // Happiness indicator
      const happyColor = tenant.happiness > 70 ? '#22c55e' : tenant.happiness > 40 ? '#f59e0b' : '#ef4444';
      ctx.fillStyle = happyColor;
      ctx.beginPath();
      ctx.arc(x + w - 8, y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Rent label (if selected or hovered)
    if (isSelected || (this.hoveredCell && this.getUnitAt(unit.floor, this.hoveredCell.x, this.hoveredCell.y) === unit)) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`€${unit.rent}/mese`, x + w / 2, y - 4);
    }
  }
  
  private drawPreviewUnit(ctx: CanvasRenderingContext2D) {
    if (!this.previewUnit) return;
    const { type, pos, floor, valid } = this.previewUnit;
    if (floor !== this.hoveredFloor) return;
    
    const unitData = UNIT_TYPES[type];
    const x = pos.x * GRID_CELL_SIZE;
    const y = floor * GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE + pos.y * GRID_CELL_SIZE;
    const w = unitData.size.x * GRID_CELL_SIZE;
    const h = unitData.size.y * GRID_CELL_SIZE;
    
    const sprite = getUnitSprite(type);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(sprite, x, y, w, h);
    ctx.globalAlpha = 1;
    
    ctx.strokeStyle = valid ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
  }
  
  private drawPreviewFurniture(ctx: CanvasRenderingContext2D) {
    if (!this.previewFurniture) return;
    const { templateId, pos, unitId, valid } = this.previewFurniture;
    
    const unit = this.units.find(u => u.id === unitId);
    if (!unit || unit.floor !== this.hoveredFloor) return;
    
    const template = FURNITURE_TEMPLATES.find(f => f.id === templateId);
    if (!template) return;
    
    const x = unit.gridPos.x * GRID_CELL_SIZE + pos.x * GRID_CELL_SIZE;
    const y = unit.floor * GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE + unit.gridPos.y * GRID_CELL_SIZE + pos.y * GRID_CELL_SIZE;
    const w = template.size.x * GRID_CELL_SIZE;
    const h = template.size.y * GRID_CELL_SIZE;
    
    const sprite = getFurnitureSprite(template);
    ctx.globalAlpha = 0.6;
    ctx.drawImage(sprite, x, y, w, h);
    ctx.globalAlpha = 1;
    
    ctx.strokeStyle = valid ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
  }
  
  private drawHoverHighlight(ctx: CanvasRenderingContext2D, floor: number) {
    if (!this.hoveredCell) return;
    const x = this.hoveredCell.x * GRID_CELL_SIZE;
    const y = floor * GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE + this.hoveredCell.y * GRID_CELL_SIZE;
    
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, GRID_CELL_SIZE, GRID_CELL_SIZE);
  }
  
  // Coordinate conversion
  screenToWorld(screenX: number, screenY: number): Vec2 {
    return {
      x: screenX / this.scale + this.offsetX,
      y: screenY / this.scale + this.offsetY,
    };
  }
  
  worldToScreen(worldX: number, worldY: number): Vec2 {
    return {
      x: (worldX - this.offsetX) * this.scale,
      y: (worldY - this.offsetY) * this.scale,
    };
  }
  
  getScale(): number {
    return this.scale;
  }
  
  getOffset(): Vec2 {
    return { x: this.offsetX, y: this.offsetY };
  }
  
  setOffset(offset: Vec2) {
    this.offsetX = offset.x;
    this.offsetY = offset.y;
    this.clampOffset();
  }
  
  centerOnFloor(floor: number) {
    this.offsetY = floor * GRID_HEIGHT_PER_FLOOR * GRID_CELL_SIZE;
    this.clampOffset();
  }
  
  destroy() {
    this.canvas.removeEventListener('mousedown', this.handlePointerDown.bind(this));
    this.canvas.removeEventListener('mousemove', this.handlePointerMove.bind(this));
    this.canvas.removeEventListener('mouseup', this.handlePointerUp.bind(this));
    this.canvas.removeEventListener('wheel', this.handleWheel.bind(this));
    this.canvas.removeEventListener('touchstart', this.handleTouchStart.bind(this));
    this.canvas.removeEventListener('touchmove', this.handleTouchMove.bind(this));
    this.canvas.removeEventListener('touchend', this.handleTouchEnd.bind(this));
  }
}