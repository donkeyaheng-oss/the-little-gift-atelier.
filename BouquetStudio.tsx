import React, { useState } from 'react';
import {
  Flower2,
  Leaf,
  Package,
  Ribbon,
  Tag,
  Undo2,
  Redo2,
  Trash2,
  Copy,
  FlipHorizontal,
  ArrowUp,
  ArrowDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { nanoid } from 'nanoid';
import type { BouquetConfig, BouquetItem, FlowerType, FoliageType } from '../types/gift';
import { FLOWER_CATALOG, FOLIAGE_CATALOG, RIBBON_COLORS, RIBBON_STYLES, WRAPPING_STYLES } from '../data/flowers';
import { BouquetCanvas } from './BouquetCanvas';
import { FlowerStemArtwork } from './FlowerArtwork';

interface BouquetStudioProps {
  bouquet: BouquetConfig;
  onChange: (next: BouquetConfig) => void;
}

type StudioTab = 'flowers' | 'foliage' | 'wrapping' | 'ribbons' | 'tag';

export const BouquetStudio: React.FC<BouquetStudioProps> = ({ bouquet, onChange }) => {
  const [tab, setTab] = useState<StudioTab>('flowers');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [past, setPast] = useState<BouquetConfig[]>([]);
  const [future, setFuture] = useState<BouquetConfig[]>([]);
  const [activeFlowerColors, setActiveFlowerColors] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const pushHistory = (snapshot: BouquetConfig) => {
    setPast((prev) => [...prev.slice(-24), snapshot]);
    setFuture([]);
  };

  const applyChange = (next: BouquetConfig, recordHistory = true) => {
    if (recordHistory) pushHistory(bouquet);
    onChange(next);
  };

  const handleUndo = () => {
    if (!past.length) return;
    const prev = past[past.length - 1];
    setPast((list) => list.slice(0, -1));
    setFuture((list) => [bouquet, ...list]);
    onChange(prev);
  };

  const handleRedo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((list) => list.slice(1));
    setPast((list) => [...list, bouquet]);
    onChange(next);
  };

  const addFlower = (type: FlowerType, color: string, defaultScale: number) => {
    const maxZ = bouquet.items.reduce((m, it) => Math.max(m, it.zIndex), 0);
    // Slight gentle offset so multiple clicks don't stack invisibly on one pixel
    const count = bouquet.items.length;
    const angle = count * 1.45;
    const radius = 18 + (count % 5) * 16;
    const newItem: BouquetItem = {
      id: nanoid(8),
      kind: 'flower',
      type,
      color,
      x: Math.round(300 + Math.cos(angle) * radius),
      y: Math.round(255 + Math.sin(angle) * radius * 0.72),
      scale: defaultScale,
      rotation: Math.round(((count % 7) - 3) * 9),
      zIndex: maxZ + 1,
    };
    applyChange({ ...bouquet, items: [...bouquet.items, newItem] });
    setSelectedId(newItem.id);
  };

  const addFoliage = (type: FoliageType, color: string) => {
    const minZ = bouquet.items.reduce((m, it) => Math.min(m, it.zIndex), 10);
    const count = bouquet.items.filter((i) => i.kind === 'foliage').length;
    const newItem: BouquetItem = {
      id: nanoid(8),
      kind: 'foliage',
      type,
      color,
      x: Math.round(300 + (count % 2 === 0 ? -78 : 78) + (count % 3 - 1) * 18),
      y: Math.round(240 + (count % 4) * 14),
      scale: 1.15,
      rotation: count % 2 === 0 ? -24 : 24,
      zIndex: minZ - 1,
    };
    applyChange({ ...bouquet, items: [...bouquet.items, newItem] });
    setSelectedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<BouquetItem>, recordHistory = false) => {
    const nextItems = bouquet.items.map((it) => (it.id === id ? { ...it, ...patch } : it));
    applyChange({ ...bouquet, items: nextItems }, recordHistory);
  };

  const duplicateSelected = () => {
    const target = bouquet.items.find((i) => i.id === selectedId);
    if (!target) return;
    const maxZ = bouquet.items.reduce((m, it) => Math.max(m, it.zIndex), 0);
    const copy: BouquetItem = {
      ...target,
      id: nanoid(8),
      x: Math.min(540, target.x + 28),
      y: Math.min(500, target.y + 18),
      zIndex: maxZ + 1,
    };
    applyChange({ ...bouquet, items: [...bouquet.items, copy] });
    setSelectedId(copy.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    applyChange({ ...bouquet, items: bouquet.items.filter((i) => i.id !== selectedId) });
    setSelectedId(null);
  };

  const shiftLayer = (direction: 'up' | 'down') => {
    if (!selectedId) return;
    const sorted = [...bouquet.items].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((i) => i.id === selectedId);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const reordered = [...sorted];
    const tmp = reordered[idx];
    reordered[idx] = reordered[swapIdx];
    reordered[swapIdx] = tmp;
    const normalized = reordered.map((item, i) => ({ ...item, zIndex: i + 1 }));
    applyChange({ ...bouquet, items: normalized });
  };

  const selectedItem = bouquet.items.find((i) => i.id === selectedId) || null;
  const selectedFlowerMeta = selectedItem?.kind === 'flower'
    ? FLOWER_CATALOG.find((f) => f.type === selectedItem.type)
    : null;
  const selectedFoliageMeta = selectedItem?.kind === 'foliage'
    ? FOLIAGE_CATALOG.find((f) => f.type === selectedItem.type)
    : null;

  const railItems: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'flowers', label: 'Flowers', icon: <Flower2 className="w-4 h-4" /> },
    { id: 'foliage', label: 'Foliage', icon: <Leaf className="w-4 h-4" /> },
    { id: 'wrapping', label: 'Wrap', icon: <Package className="w-4 h-4" /> },
    { id: 'ribbons', label: 'Ribbon', icon: <Ribbon className="w-4 h-4" /> },
    { id: 'tag', label: 'Tag', icon: <Tag className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#fdfaf6]/92 backdrop-blur-md border border-[#632638]/12 rounded-2xl shadow-[0_18px_50px_-20px_rgba(45,31,35,0.18)] overflow-hidden text-[#2d1f23]">
      {/* Studio utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-[#632638]/10 bg-[#faf4ed]/80">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-xl font-semibold text-[#2d1f23] whitespace-nowrap">
            Bouquet Studio
          </h3>
          <span className="text-xs text-[#632638]/65 tabular-nums whitespace-nowrap">
            {bouquet.items.length} stems
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!past.length}
            title="Undo"
            className="p-2 rounded-lg text-[#2d1f23] hover:bg-[#632638]/8 disabled:opacity-30 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!future.length}
            title="Redo"
            className="p-2 rounded-lg text-[#2d1f23] hover:bg-[#632638]/8 disabled:opacity-30 transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <span className="h-4 w-px bg-[#632638]/15 mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
            className="p-2 rounded-lg text-[#2d1f23] hover:bg-[#632638]/8 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs tabular-nums w-11 text-center text-[#632638]/80">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
            className="p-2 rounded-lg text-[#2d1f23] hover:bg-[#632638]/8 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <span className="h-4 w-px bg-[#632638]/15 mx-1" aria-hidden="true" />
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#632638] hover:bg-[#632638]/8 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  applyChange({ ...bouquet, items: [] });
                  setSelectedId(null);
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-medium bg-[#632638] text-white rounded-md whitespace-nowrap"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs text-[#632638]/75 hover:text-[#632638]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main 3-column Floret-inspired studio workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[84px_1fr_330px] min-h-[600px]">
        {/* Left Icon Rail */}
        <div className="flex lg:flex-col items-center justify-center lg:justify-start gap-2 p-3 border-b lg:border-b-0 lg:border-r border-[#632638]/10 bg-[#faf5ef]/60 overflow-x-auto">
          {railItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-w-[60px] py-2.5 px-2 rounded-xl text-[11px] font-medium transition-all ${
                  active
                    ? 'bg-[#632638] text-[#faf6f1] shadow-sm'
                    : 'text-[#632638]/75 hover:bg-[#632638]/8 hover:text-[#2d1f23]'
                }`}
              >
                {item.icon}
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Arrangement Canvas */}
        <div className="relative flex flex-col bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#f7efe6_75%,#efe4d7_100%)] overflow-hidden min-h-[430px] lg:min-h-[600px]">
          <div className="flex-1 flex items-center justify-center p-2 md:p-5 overflow-hidden">
            <BouquetCanvas
              bouquet={bouquet}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpdateItem={(id, patch) => updateItem(id, patch, false)}
              onCommitHistory={() => pushHistory(bouquet)}
              zoom={zoom}
            />
          </div>

          {bouquet.items.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center px-6 py-4 bg-white/80 backdrop-blur-sm rounded-xl border border-[#632638]/10">
                <p className="font-display text-2xl text-[#632638]">Begin your arrangement</p>
                <p className="text-xs text-[#2d1f23]/70 mt-1">
                  Tap flowers or foliage on the right to add them, then drag freely.
                </p>
              </div>
            </div>
          )}

          {/* Selected stem quick strip */}
          {selectedItem && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white/90 border-t border-[#632638]/12 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs text-[#2d1f23]/80">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#2d1f23]/15"
                  style={{ backgroundColor: selectedItem.color }}
                />
                <span className="font-medium capitalize">{selectedItem.type.replace('-', ' ')}</span>
                <span className="text-[#2d1f23]/45 tabular-nums">
                  ({selectedItem.x}, {selectedItem.y}) · {selectedItem.rotation}°
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftLayer('up')}
                  title="Bring forward"
                  className="p-1.5 rounded-md hover:bg-[#632638]/10 text-[#2d1f23]"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftLayer('down')}
                  title="Send backward"
                  className="p-1.5 rounded-md hover:bg-[#632638]/10 text-[#2d1f23]"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateItem(selectedItem.id, { flipped: !selectedItem.flipped }, true)}
                  title="Flip horizontally"
                  className="p-1.5 rounded-md hover:bg-[#632638]/10 text-[#2d1f23]"
                >
                  <FlipHorizontal className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  title="Duplicate stem"
                  className="p-1.5 rounded-md hover:bg-[#632638]/10 text-[#2d1f23]"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  title="Remove stem"
                  className="p-1.5 rounded-md hover:bg-rose-100 text-rose-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Inspector & Botanical Library */}
        <div className="border-t lg:border-t-0 lg:border-l border-[#632638]/10 bg-[#fdfaf6] flex flex-col max-h-[680px]">
          {/* Selected stem fine positioning controls */}
          {selectedItem && (
            <div className="p-4 border-b border-[#632638]/10 bg-[#f8f0e7]/65 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#632638] capitalize">
                  Adjust {selectedItem.type.replace('-', ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="text-xs text-[#632638]/65 hover:text-[#632638]"
                >
                  Done
                </button>
              </div>

              {(selectedFlowerMeta || selectedFoliageMeta) && (
                <div className="flex flex-wrap gap-1.5">
                  {(selectedFlowerMeta?.colors || selectedFoliageMeta?.colors || []).map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.name}
                      onClick={() => updateItem(selectedItem.id, { color: c.hex }, true)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        selectedItem.color === c.hex ? 'border-[#632638] scale-110' : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Scale</span>
                    <span className="tabular-nums">{selectedItem.scale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min="0.45"
                    max="2.0"
                    step="0.05"
                    value={selectedItem.scale}
                    onChange={(e) => updateItem(selectedItem.id, { scale: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Angle</span>
                    <span className="tabular-nums">{selectedItem.rotation}°</span>
                  </span>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    value={selectedItem.rotation}
                    onChange={(e) => updateItem(selectedItem.id, { rotation: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Horizontal</span>
                    <span className="tabular-nums">{selectedItem.x}</span>
                  </span>
                  <input
                    type="range"
                    min="45"
                    max="555"
                    step="1"
                    value={selectedItem.x}
                    onChange={(e) => updateItem(selectedItem.id, { x: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between text-[#2d1f23]/70">
                    <span>Vertical</span>
                    <span className="tabular-nums">{selectedItem.y}</span>
                  </span>
                  <input
                    type="range"
                    min="50"
                    max="595"
                    step="1"
                    value={selectedItem.y}
                    onChange={(e) => updateItem(selectedItem.id, { y: Number(e.target.value) })}
                    className="w-full atelier-slider"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Tab content */}
          <div className="p-4 overflow-y-auto flex-1 space-y-4">
            {tab === 'flowers' && (
              <>
                <p className="text-xs text-[#2d1f23]/65">
                  Choose a shade, then tap any blossom to add it to your bouquet canvas.
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {FLOWER_CATALOG.map((flower) => {
                    const chosenColor = activeFlowerColors[flower.type] || flower.defaultColor;
                    return (
                      <div
                        key={flower.type}
                        className="border border-[#632638]/10 rounded-xl p-2.5 bg-white hover:border-[#632638]/35 transition-colors flex flex-col gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => addFlower(flower.type, chosenColor, flower.defaultScale)}
                          className="group flex flex-col items-center gap-1 text-center"
                        >
                          <div className="w-16 h-16 flex items-center justify-center rounded-lg bg-[#faf5ef] group-hover:scale-105 transition-transform">
                            <svg viewBox="-40 -40 80 80" className="w-14 h-14 overflow-visible">
                              <FlowerStemArtwork
                                type={flower.type}
                                kind="flower"
                                color={chosenColor}
                                showStem={false}
                              />
                            </svg>
                          </div>
                          <span className="text-xs font-medium text-[#2d1f23] leading-tight">
                            {flower.label}
                          </span>
                          <span className="text-[10px] text-[#632638]/60">{flower.meaning}</span>
                        </button>
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {flower.colors.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.name}
                              onClick={() =>
                                setActiveFlowerColors((prev) => ({ ...prev, [flower.type]: c.hex }))
                              }
                              className={`w-3.5 h-3.5 rounded-full border ${
                                chosenColor === c.hex
                                  ? 'border-[#632638] scale-125'
                                  : 'border-[#2d1f23]/15'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => addFlower(flower.type, chosenColor, flower.defaultScale)}
                          className="flex items-center justify-center gap-1 text-[11px] font-medium text-[#632638] py-1 rounded-md bg-[#faf3ed] hover:bg-[#632638] hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {tab === 'foliage' && (
              <div className="space-y-3">
                <p className="text-xs text-[#2d1f23]/65">
                  Foliage tucks gently behind your flowers to create natural fullness.
                </p>
                {FOLIAGE_CATALOG.map((leaf) => {
                  const chosen = activeFlowerColors[leaf.type] || leaf.defaultColor;
                  return (
                    <div
                      key={leaf.type}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#632638]/10 hover:border-[#632638]/30 transition-colors"
                    >
                      <div className="w-12 h-14 flex items-center justify-center bg-[#f6f3ec] rounded-lg shrink-0">
                        <svg viewBox="-35 -105 70 130" className="w-10 h-12 overflow-visible">
                          <FlowerStemArtwork type={leaf.type} kind="foliage" color={chosen} showStem={false} />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#2d1f23]">{leaf.label}</p>
                        <div className="flex gap-1.5 mt-1.5">
                          {leaf.colors.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.name}
                              onClick={() => setActiveFlowerColors((prev) => ({ ...prev, [leaf.type]: c.hex }))}
                              className={`w-4 h-4 rounded-full border ${
                                chosen === c.hex ? 'border-[#632638] scale-110' : 'border-white shadow-sm'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addFoliage(leaf.type, chosen)}
                        className="px-3 py-1.5 text-xs font-medium bg-[#632638] text-white rounded-lg hover:bg-[#4e1d2c] transition-colors shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  );
                })}
                <label className="flex items-center justify-between pt-2 text-xs text-[#2d1f23]/80 cursor-pointer">
                  <span>Show stems beneath wrap</span>
                  <input
                    type="checkbox"
                    checked={bouquet.stemVisibility}
                    onChange={(e) => applyChange({ ...bouquet, stemVisibility: e.target.checked })}
                    className="accent-[#632638]"
                  />
                </label>
              </div>
            )}

            {tab === 'wrapping' && (
              <div className="space-y-4">
                <p className="text-xs text-[#2d1f23]/65">
                  Select a wrapping paper style and fine-tune its color tone.
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {WRAPPING_STYLES.map((wrap) => {
                    const active = bouquet.wrapping === wrap.id;
                    return (
                      <button
                        key={wrap.id}
                        type="button"
                        onClick={() =>
                          applyChange({ ...bouquet, wrapping: wrap.id, wrappingColor: wrap.defaultColor })
                        }
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active ? 'border-[#632638] bg-[#f8efe8]' : 'border-[#632638]/12 bg-white hover:border-[#632638]/35'
                        }`}
                      >
                        <span
                          className="block w-full h-10 rounded-lg border border-[#2d1f23]/10 mb-2"
                          style={{ backgroundColor: wrap.defaultColor }}
                        />
                        <span className="text-xs font-medium text-[#2d1f23]">{wrap.label}</span>
                      </button>
                    );
                  })}
                </div>
                <label className="flex items-center justify-between text-xs pt-2 border-t border-[#632638]/10">
                  <span className="font-medium text-[#2d1f23]">Custom Paper Tint</span>
                  <input
                    type="color"
                    value={bouquet.wrappingColor}
                    onChange={(e) => applyChange({ ...bouquet, wrappingColor: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                </label>
              </div>
            )}

            {tab === 'ribbons' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#632638]">Ribbon Style</p>
                  <div className="flex flex-col gap-2">
                    {RIBBON_STYLES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => applyChange({ ...bouquet, ribbonStyle: r.id })}
                        className={`px-3.5 py-2.5 text-sm rounded-xl border text-left transition-colors ${
                          bouquet.ribbonStyle === r.id
                            ? 'border-[#632638] bg-[#632638] text-white'
                            : 'border-[#632638]/15 bg-white text-[#2d1f23] hover:border-[#632638]/40'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#632638]/10">
                  <p className="text-xs font-semibold text-[#632638]">Ribbon Color</p>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onClick={() => applyChange({ ...bouquet, ribbonColor: c.hex })}
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${
                          bouquet.ribbonColor === c.hex ? 'border-[#632638] scale-110' : 'border-white shadow-sm'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={bouquet.ribbonColor}
                      onChange={(e) => applyChange({ ...bouquet, ribbonColor: e.target.value })}
                      className="w-8 h-8 rounded-full cursor-pointer"
                      title="Pick custom ribbon color"
                    />
                  </div>
                </div>
              </div>
            )}

            {tab === 'tag' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between text-sm font-medium text-[#2d1f23]">
                  <span>Include greeting tag</span>
                  <input
                    type="checkbox"
                    checked={bouquet.tag.enabled}
                    onChange={(e) =>
                      applyChange({ ...bouquet, tag: { ...bouquet.tag, enabled: e.target.checked } })
                    }
                    className="accent-[#632638] w-4 h-4"
                  />
                </label>
                {bouquet.tag.enabled && (
                  <div className="space-y-3 text-xs">
                    <label className="block space-y-1">
                      <span className="text-[#2d1f23]/70">Handwritten Script Line</span>
                      <input
                        type="text"
                        maxLength={24}
                        value={bouquet.tag.text}
                        onChange={(e) =>
                          applyChange({ ...bouquet, tag: { ...bouquet.tag, text: e.target.value } })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white focus:border-[#632638] outline-none"
                        placeholder="For You"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[#2d1f23]/70">Small Note</span>
                      <input
                        type="text"
                        maxLength={28}
                        value={bouquet.tag.subtext}
                        onChange={(e) =>
                          applyChange({ ...bouquet, tag: { ...bouquet.tag, subtext: e.target.value } })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#632638]/20 bg-white focus:border-[#632638] outline-none"
                        placeholder="With all my love"
                      />
                    </label>
                    <div className="flex items-center justify-between">
                      <span className="text-[#2d1f23]/70">Card Color</span>
                      <input
                        type="color"
                        value={bouquet.tag.color}
                        onChange={(e) =>
                          applyChange({ ...bouquet, tag: { ...bouquet.tag, color: e.target.value } })
                        }
                        className="w-8 h-8 rounded cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#2d1f23]/70">Ink Color</span>
                      <input
                        type="color"
                        value={bouquet.tag.textColor}
                        onChange={(e) =>
                          applyChange({ ...bouquet, tag: { ...bouquet.tag, textColor: e.target.value } })
                        }
                        className="w-8 h-8 rounded cursor-pointer"
                      />
                    </div>
                    <label className="block space-y-1">
                      <span className="flex justify-between text-[#2d1f23]/70">
                        <span>Tag Tilt</span>
                        <span className="tabular-nums">{bouquet.tag.rotation}°</span>
                      </span>
                      <input
                        type="range"
                        min="-28"
                        max="28"
                        value={bouquet.tag.rotation}
                        onChange={(e) =>
                          applyChange({ ...bouquet, tag: { ...bouquet.tag, rotation: Number(e.target.value) } })
                        }
                        className="w-full atelier-slider"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
