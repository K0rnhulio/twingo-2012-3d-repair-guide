import React from 'react';
import {
  Car,
  Layers,
  Tag,
  Download,
  Upload,
  GraduationCap,
  BookOpen,
  Maximize2,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { BodyDisplayMode, PaintColorId } from '../types/vehicle';
import { PAINT_OPTIONS } from '../data/twingoParts';

interface TopToolbarProps {
  bodyMode: BodyDisplayMode;
  onBodyModeChange: (mode: BodyDisplayMode) => void;
  paintColor: PaintColorId;
  onPaintColorChange: (color: PaintColorId) => void;
  explodeAmount: number;
  onExplodeChange: (val: number) => void;
  bonnetOpen: boolean;
  onToggleBonnet: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  studiedCount: number;
  totalCount: number;
  aiOpen: boolean;
  onToggleAi: () => void;
  onOpenSpecsModal: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  bodyMode,
  onBodyModeChange,
  paintColor,
  onPaintColorChange,
  explodeAmount,
  onExplodeChange,
  bonnetOpen,
  onToggleBonnet,
  showLabels,
  onToggleLabels,
  studiedCount,
  totalCount,
  aiOpen,
  onToggleAi,
  onOpenSpecsModal,
  onExportJson,
  onImportJson,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const pct = Math.round(explodeAmount * 100);

  return (
    <header className="topbar">
      {/* Brand / Vehicle Badge */}
      <div className="topbar-brand">
        <div className="brand-icon">
          <Car size={18} />
        </div>
        <div className="brand-text">
          <div className="brand-title">
            2012 Renault Twingo II <span className="brand-badge">1.2 16V D4F</span>
          </div>
          <div className="brand-sub">Interactive 3D Workshop &amp; Intern Training Guide</div>
        </div>
        <button
          type="button"
          className="icon-pill-btn"
          onClick={onOpenSpecsModal}
          title="Vehicle Quick Reference Specs"
        >
          <BookOpen size={14} />
          <span>Specs</span>
        </button>
      </div>

      {/* Center 3D View Controls */}
      <div className="topbar-controls">
        {/* Body Cutaway Mode */}
        <div className="segmented" role="group" aria-label="Body display mode">
          <button
            type="button"
            className={bodyMode === 'solid' ? 'active' : ''}
            onClick={() => onBodyModeChange('solid')}
            title="Solid Painted Body (Shortcut: X)"
          >
            Solid
          </button>
          <button
            type="button"
            className={bodyMode === 'xray' ? 'active' : ''}
            onClick={() => onBodyModeChange('xray')}
            title="X-Ray Translucent Cutaway (Shortcut: X)"
          >
            X-Ray
          </button>
          <button
            type="button"
            className={bodyMode === 'hidden' ? 'active' : ''}
            onClick={() => onBodyModeChange('hidden')}
            title="Hide Exterior Body Panels"
          >
            Chassis
          </button>
        </div>

        {/* Paint Swatches (when solid) */}
        {bodyMode === 'solid' && (
          <div className="paint-swatches" title="Exterior Paint Color">
            {PAINT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`swatch ${paintColor === opt.id ? 'active' : ''}`}
                style={{ backgroundColor: opt.hex }}
                onClick={() => onPaintColorChange(opt.id)}
                title={opt.name}
                aria-label={opt.name}
              />
            ))}
          </div>
        )}

        <div className="toolbar-divider" />

        {/* Pop Bonnet Toggle */}
        <button
          type="button"
          className={`toggle-btn ${bonnetOpen ? 'active' : ''}`}
          onClick={onToggleBonnet}
          title="Open / Close Front Bonnet (Shortcut: B)"
        >
          <ChevronUp size={15} className={bonnetOpen ? 'rot-180' : ''} />
          <span>{bonnetOpen ? 'Close Bonnet' : 'Pop Bonnet'}</span>
        </button>

        {/* 3D Callout Pins Toggle */}
        <button
          type="button"
          className={`toggle-btn ${showLabels ? 'active' : ''}`}
          onClick={onToggleLabels}
          title="Toggle 3D Part Callout Pins (Shortcut: L)"
        >
          <Tag size={14} />
          <span>3D Pins</span>
        </button>

        <div className="toolbar-divider" />

        {/* Exploded View Slider */}
        <div className="explode-control">
          <Layers size={14} className="explode-icon" />
          <span className="explode-label">Explode</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pct}
            onChange={(e) => onExplodeChange(Number(e.target.value) / 100)}
            aria-label="Exploded view percentage"
          />
          <span className="explode-val">{pct}%</span>
          <button
            type="button"
            className="mini-btn"
            onClick={() => onExplodeChange(pct > 10 ? 0 : 0.85)}
            title="Toggle Exploded View (Shortcut: E)"
          >
            <Maximize2 size={12} />
          </button>
        </div>
      </div>

      {/* Right Training Progress, AI Mentor & JSON Export/Import */}
      <div className="topbar-actions">
        <button
          type="button"
          className={`ai-nav-btn ${aiOpen ? 'active' : ''}`}
          onClick={onToggleAi}
          title="Ask Gemini AI Mechanic Mentor to show you in 3D (Shortcut: A)"
        >
          <Sparkles size={14} />
          <span>AI Mentor</span>
        </button>

        <div className="progress-pill" title="Intern Study Mastery Progress">
          <GraduationCap size={15} />
          <span>
            {studiedCount}/{totalCount}
          </span>
        </div>

        <button
          type="button"
          className="icon-pill-btn"
          onClick={onExportJson}
          title="Export Intern Notes & Customizations (.json)"
        >
          <Download size={14} />
          <span>Export</span>
        </button>

        <button
          type="button"
          className="icon-pill-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Import Training Pack (.json)"
        >
          <Upload size={14} />
          <span>Import</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportJson(file);
            e.target.value = '';
          }}
        />
      </div>
    </header>
  );
};
