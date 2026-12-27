import React, { useRef, useState } from 'react';
import { Move, RotateCw, Maximize2 } from 'lucide-react';
import type { BouquetConfig, BouquetItem } from '../types/gift';
import { FlowerStemArtwork, WrappingBackLayer, WrappingFrontLayer } from './FlowerArtwork';

interface BouquetCanvasProps {
  bouquet: BouquetConfig;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onUpdateItem?: (id: string, patch: Partial<BouquetItem>) => void;
  onCommitHistory?: () => void;
  readOnly?: boolean;
  zoom?: number;
  className?: string;
}

const VIEW_W = 600;
const VIEW_H = 700;

export const BouquetCanvas: React.FC<BouquetCanvasProps> = ({
  bouquet,
  selectedId = null,
  onSelect,
  onUpdateItem,
  onCommitHistory,
  readOnly = false,
  zoom = 1,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragState, setDragState] = useState<{
    mode: 'move' | 'rotate' | 'resize';
    id: string;
    startX: number;
    startY: number;
    itemX: number;
    itemY: number;
    itemScale: number;
    itemRot: number;
    startAngle: number;
    startDist: number;
  } | null>(null);

  const clientToView = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 300, y: 350 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W,
      y: ((clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  const handlePointerDownItem = (
    e: React.PointerEvent,
    item: BouquetItem,
    mode: 'move' | 'rotate' | 'resize'
  ) => {
    if (readOnly) return;
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    onSelect?.(item.id);
    const pt = clientToView(e.clientX, e.clientY);
    const startAngle = Math.atan2(pt.y - item.y, pt.x - item.x) * (180 / Math.PI);
    const startDist = Math.hypot(pt.x - item.x, pt.y - item.y) || 1;
    setDragState({
      mode,
      id: item.id,
      startX: pt.x,
      startY: pt.y,
      itemX: item.x,
      itemY: item.y,
      itemScale: item.scale,
      itemRot: item.rotation,
      startAngle,
      startDist,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState || readOnly || !onUpdateItem) return;
    const pt = clientToView(e.clientX, e.clientY);

    if (dragState.mode === 'move') {
      const nextX = Math.max(40, Math.min(VIEW_W - 40, dragState.itemX + (pt.x - dragState.startX)));
      const nextY = Math.max(45, Math.min(VIEW_H - 95, dragState.itemY + (pt.y - dragState.startY)));
      onUpdateItem(dragState.id, { x: Math.round(nextX), y: Math.round(nextY) });
    } else if (dragState.mode === 'rotate') {
      const angle = Math.atan2(pt.y - dragState.itemY, pt.x - dragState.itemX) * (180 / Math.PI);
      let nextRot = Math.round(dragState.itemRot + (angle - dragState.startAngle));
      while (nextRot > 180) nextRot -= 360;
      while (nextRot < -180) nextRot += 360;
      onUpdateItem(dragState.id, { rotation: nextRot });
    } else if (dragState.mode === 'resize') {
      const dist = Math.hypot(pt.x - dragState.itemX, pt.y - dragState.itemY);
      const ratio = dist / dragState.startDist;
      const nextScale = Math.max(0.45, Math.min(2.1, Number((dragState.itemScale * ratio).toFixed(2))));
      onUpdateItem(dragState.id, { scale: nextScale });
    }
  };

  const handlePointerUp = () => {
    if (dragState) {
      setDragState(null);
      onCommitHistory?.();
    }
  };

  // Preserve exact sender Z-order across editor, preview, and recipient opening
  const sortedItems = [...bouquet.items].sort((a, b) => a.zIndex - b.zIndex);
  const selectedItem = !readOnly ? sortedItems.find((it) => it.id === selectedId) : null;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none ${className}`}
      onClick={() => !readOnly && onSelect?.(null)}
    >
      <div
        className="w-full h-full max-w-[600px] max-h-[700px] flex items-center justify-center transition-transform duration-200"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-full overflow-visible drop-shadow-[0_22px_36px_rgba(45,31,35,0.14)]"
          style={{ touchAction: readOnly ? 'auto' : 'none' }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label="Custom arranged flower bouquet"
        >
          {/* Back paper wrapper */}
          <WrappingBackLayer style={bouquet.wrapping} color={bouquet.wrappingColor} />

          {/* Exact user-positioned flowers & foliage in preserved z-order */}
          {sortedItems.map((item) => {
            const isSelected = !readOnly && item.id === selectedId;
            return (
              <g
                key={item.id}
                transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.flipped ? -item.scale : item.scale} ${item.scale})`}
                onClick={(e) => {
                  if (!readOnly) {
                    e.stopPropagation();
                    onSelect?.(item.id);
                  }
                }}
                onPointerDown={(e) => handlePointerDownItem(e, item, 'move')}
                style={{ cursor: readOnly ? 'default' : 'grab' }}
                className={isSelected ? 'filter drop-shadow-[0_6px_12px_rgba(99,38,56,0.3)]' : ''}
              >
                <FlowerStemArtwork
                  type={item.type}
                  kind={item.kind}
                  color={item.color}
                  showStem={bouquet.stemVisibility}
                />
                {/* Generous invisible hit area for touch dragging */}
                {!readOnly && <circle cx={0} cy={0} r={34} fill="transparent" />}
              </g>
            );
          })}

          {/* Front paper cone folds & ribbon bow */}
          <WrappingFrontLayer
            style={bouquet.wrapping}
            color={bouquet.wrappingColor}
            ribbonStyle={bouquet.ribbonStyle}
            ribbonColor={bouquet.ribbonColor}
          />

          {/* Greeting tag */}
          {bouquet.tag.enabled && (
            <g
              transform={`translate(${356 + bouquet.tag.offsetX} ${548 + bouquet.tag.offsetY}) rotate(${bouquet.tag.rotation})`}
            >
              <line x1={-32} y1={-4} x2={-8} y2={8} stroke="#a68a64" strokeWidth="1.2" />
              <rect
                x={-8}
                y={-8}
                width={126}
                height={58}
                rx={6}
                fill={bouquet.tag.color}
                stroke="rgba(99,38,56,0.22)"
                strokeWidth="1"
              />
              <circle cx={4} cy={14} r={3.2} fill="#faf6f1" stroke="rgba(99,38,56,0.28)" strokeWidth="0.9" />
              <text
                x={60}
                y={18}
                textAnchor="middle"
                fill={bouquet.tag.textColor}
                style={{ fontFamily: "'Pinyon Script', cursive", fontSize: 22 }}
              >
                {bouquet.tag.text.slice(0, 18)}
              </text>
              <text
                x={60}
                y={36}
                textAnchor="middle"
                fill={bouquet.tag.textColor}
                opacity="0.72"
                style={{ fontFamily: "'Lora', serif", fontSize: 10.5 }}
              >
                {bouquet.tag.subtext.slice(0, 22)}
              </text>
            </g>
          )}

          {/* Selection handles rendered on top so always reachable */}
          {selectedItem && !readOnly && (
            <g
              transform={`translate(${selectedItem.x} ${selectedItem.y}) rotate(${selectedItem.rotation})`}
            >
              <rect
                x={-40 * selectedItem.scale}
                y={-40 * selectedItem.scale}
                width={80 * selectedItem.scale}
                height={80 * selectedItem.scale}
                rx={8}
                fill="none"
                stroke="#632638"
                strokeWidth={1.6}
                strokeDasharray="5 4"
                pointerEvents="none"
              />
              {/* Rotation handle */}
              <line
                x1={0}
                y1={-40 * selectedItem.scale}
                x2={0}
                y2={-62 * selectedItem.scale}
                stroke="#632638"
                strokeWidth={1.4}
                pointerEvents="none"
              />
              <g
                transform={`translate(0 ${-62 * selectedItem.scale})`}
                onPointerDown={(e) => handlePointerDownItem(e, selectedItem, 'rotate')}
                style={{ cursor: 'crosshair' }}
              >
                <circle r={12} fill="#faf6f1" stroke="#632638" strokeWidth={1.6} />
                <RotateCw x={-6} y={-6} width={12} height={12} color="#632638" />
              </g>
              {/* Resize handle */}
              <g
                transform={`translate(${40 * selectedItem.scale} ${40 * selectedItem.scale})`}
                onPointerDown={(e) => handlePointerDownItem(e, selectedItem, 'resize')}
                style={{ cursor: 'nwse-resize' }}
              >
                <circle r={12} fill="#632638" stroke="#faf6f1" strokeWidth={1.6} />
                <Maximize2 x={-6} y={-6} width={12} height={12} color="#faf6f1" />
              </g>
              {/* Center drag indicator */}
              <g pointerEvents="none" opacity={0.55}>
                <Move x={-7} y={-7} width={14} height={14} color="#632638" />
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
