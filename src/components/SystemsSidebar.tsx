import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Focus,
  RotateCcw,
} from 'lucide-react';
import { SystemId, VehiclePart } from '../types/vehicle';
import { SYSTEMS } from '../data/twingoParts';

interface SystemsSidebarProps {
  parts: VehiclePart[];
  visibleSystems: Record<SystemId, boolean>;
  selectedPartId: string | null;
  studiedPartIds: Set<string>;
  customizedPartIds: Set<string>;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onToggleSystem: (sys: SystemId) => void;
  onIsolateSystem: (sys: SystemId) => void;
  onShowAllSystems: () => void;
  onSelectPart: (partId: string) => void;
}

export const SystemsSidebar: React.FC<SystemsSidebarProps> = ({
  parts,
  visibleSystems,
  selectedPartId,
  studiedPartIds,
  customizedPartIds,
  collapsed,
  onToggleCollapsed,
  onToggleSystem,
  onIsolateSystem,
  onShowAllSystems,
  onSelectPart,
}) => {
  const [query, setQuery] = useState('');
  const [openSystems, setOpenSystems] = useState<Record<SystemId, boolean>>({
    body: true,
    engine: true,
    drivetrain: true,
    cooling: false,
    brakes: true,
    suspension: false,
    electrical: false,
  });

  const filteredParts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return parts;
    return parts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tools.some((t) => t.toLowerCase().includes(q)) ||
        p.commonFaults.some((f) => f.toLowerCase().includes(q))
    );
  }, [parts, query]);

  const anyHidden = Object.values(visibleSystems).some((v) => !v);

  if (collapsed) {
    return (
      <button
        type="button"
        className="sidebar-expand-fab"
        onClick={onToggleCollapsed}
        title="Open Systems & Parts Explorer"
      >
        <PanelLeftOpen size={18} />
        <span>Parts</span>
      </button>
    );
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <h2>Systems &amp; Assemblies</h2>
          <p>{parts.length} interactive Twingo II parts</p>
        </div>
        <button
          type="button"
          className="ghost-icon-btn"
          onClick={onToggleCollapsed}
          title="Collapse Explorer"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {/* Search Input */}
      <div className="sidebar-search">
        <Search size={14} className="search-ico" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search part, tool, fault (e.g. spark, 8mm)..."
        />
        {query && (
          <button type="button" className="clear-search" onClick={() => setQuery('')}>
            ×
          </button>
        )}
      </div>

      {/* Quick Layer Action */}
      {anyHidden && (
        <div className="layer-banner">
          <span>Some layers are hidden</span>
          <button type="button" onClick={onShowAllSystems}>
            <RotateCcw size={12} /> Show All
          </button>
        </div>
      )}

      {/* System Accordions */}
      <div className="systems-list">
        {SYSTEMS.map((sys) => {
          const sysParts = filteredParts.filter((p) => p.system === sys.id);
          if (query.trim() && sysParts.length === 0) return null;

          const isOpen = query.trim().length > 0 || openSystems[sys.id];
          const isVisible = visibleSystems[sys.id];
          const studiedInSys = sysParts.filter((p) => studiedPartIds.has(p.id)).length;

          return (
            <div key={sys.id} className={`sys-group ${!isVisible ? 'muted' : ''}`}>
              <div className="sys-row">
                <button
                  type="button"
                  className="sys-toggle"
                  onClick={() => setOpenSystems((prev) => ({ ...prev, [sys.id]: !prev[sys.id] }))}
                >
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <span className="sys-dot" style={{ backgroundColor: sys.color }} />
                  <span className="sys-name">{sys.name}</span>
                  <span className="sys-count">
                    {studiedInSys}/{sysParts.length}
                  </span>
                </button>

                <div className="sys-actions">
                  <button
                    type="button"
                    className="mini-icon-btn"
                    onClick={() => onIsolateSystem(sys.id)}
                    title={`Isolate ${sys.shortName} layer`}
                  >
                    <Focus size={13} />
                  </button>
                  <button
                    type="button"
                    className={`mini-icon-btn ${!isVisible ? 'off' : ''}`}
                    onClick={() => onToggleSystem(sys.id)}
                    title={isVisible ? `Hide ${sys.shortName}` : `Show ${sys.shortName}`}
                  >
                    {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="part-items">
                  {sysParts.map((part) => {
                    const isSelected = part.id === selectedPartId;
                    const isStudied = studiedPartIds.has(part.id);
                    const hasCustom = customizedPartIds.has(part.id);

                    return (
                      <button
                        key={part.id}
                        type="button"
                        className={`part-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => onSelectPart(part.id)}
                      >
                        <div className="part-row-main">
                          <span className="part-row-name">{part.shortName}</span>
                          <span className="part-row-code">{part.code}</span>
                        </div>
                        <div className="part-row-badges">
                          {hasCustom && <span className="edited-dot" title="Edited by intern" />}
                          {isStudied && (
                            <CheckCircle2 size={14} className="studied-ico" aria-label="Studied" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
