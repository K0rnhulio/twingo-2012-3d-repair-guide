import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Wrench } from 'lucide-react';
import {
  AiSceneAction,
  BodyDisplayMode,
  CameraPreset,
  InternTrainingState,
  PaintColorId,
  PartCustomization,
  SystemId,
} from './types/vehicle';
import { CAMERA_PRESETS, INITIAL_PARTS, SYSTEMS, VEHICLE_INFO } from './data/twingoParts';
import { TopToolbar } from './components/TopToolbar';
import { SystemsSidebar } from './components/SystemsSidebar';
import { CarViewport } from './components/CarViewport';
import { PartInspector } from './components/PartInspector';
import { AiMentorPanel } from './components/AiMentorPanel';

const STORAGE_KEY = 'twingo-2012-d4f-training-v1';

const DEFAULT_TRAINING_STATE: InternTrainingState = {
  internName: 'Workshop Intern',
  vehicleVinOrPlate: '2012 Twingo II 1.2 16V',
  customizations: {},
};

function loadTrainingState(): InternTrainingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TRAINING_STATE;
    const parsed = JSON.parse(raw) as Partial<InternTrainingState>;
    return {
      internName: parsed.internName || DEFAULT_TRAINING_STATE.internName,
      vehicleVinOrPlate: parsed.vehicleVinOrPlate || DEFAULT_TRAINING_STATE.vehicleVinOrPlate,
      customizations: parsed.customizations || {},
    };
  } catch {
    return DEFAULT_TRAINING_STATE;
  }
}

export const App: React.FC = () => {
  const [bodyMode, setBodyMode] = useState<BodyDisplayMode>('xray');
  const [paintColor, setPaintColor] = useState<PaintColorId>('blue');
  const [explodeAmount, setExplodeAmount] = useState<number>(0);
  const [bonnetOpen, setBonnetOpen] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [specsModalOpen, setSpecsModalOpen] = useState<boolean>(false);
  const [aiOpen, setAiOpen] = useState<boolean>(true);

  const [visibleSystems, setVisibleSystems] = useState<Record<SystemId, boolean>>({
    body: true,
    engine: true,
    drivetrain: true,
    cooling: true,
    brakes: true,
    suspension: true,
    electrical: true,
  });

  const [selectedPartId, setSelectedPartId] = useState<string | null>('engine-block');
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [cameraGoal, setCameraGoal] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    seq: number;
  } | null>(null);

  const [trainingState, setTrainingState] = useState<InternTrainingState>(loadTrainingState);
  const [serverSyncReady, setServerSyncReady] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Load shared training state from homeserver API if running behind server.mjs (Coolify)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/training')
      .then((res) => (res.ok ? res.json() : null))
      .then((remote: Partial<InternTrainingState> | null) => {
        if (cancelled || !remote || typeof remote !== 'object' || !remote.customizations) return;
        setServerSyncReady(true);
        // Merge remote state with any local edits (prefer remote when populated)
        setTrainingState((local) => {
          const remoteCount = Object.keys(remote.customizations ?? {}).length;
          if (remoteCount === 0 && Object.keys(local.customizations).length > 0) {
            return local;
          }
          return {
            internName: remote.internName || local.internName,
            vehicleVinOrPlate: remote.vehicleVinOrPlate || local.vehicleVinOrPlate,
            customizations: {
              ...local.customizations,
              ...remote.customizations,
            },
          };
        });
      })
      .catch(() => {
        // Running in static/Vite dev mode — localStorage-only mode
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist intern edits automatically to localStorage AND homeserver volume (when available)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trainingState));
    } catch {
      // Ignore storage quota errors
    }

    if (!serverSyncReady) return;
    const timer = window.setTimeout(() => {
      fetch('/api/training', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trainingState),
      }).catch(() => {
        // Keep localStorage copy if server temporarily unreachable
      });
    }, 450);

    return () => window.clearTimeout(timer);
  }, [trainingState, serverSyncReady]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  }, []);

  const flyToPart = useCallback(
    (partId: string, currentExplode: number) => {
      const part = INITIAL_PARTS.find((p) => p.id === partId);
      if (!part) return;
      const target: [number, number, number] = [
        part.anchor[0] + part.explodeOffset[0] * currentExplode,
        part.anchor[1] + part.explodeOffset[1] * currentExplode,
        part.anchor[2] + part.explodeOffset[2] * currentExplode,
      ];
      const position: [number, number, number] = [
        target[0] + part.cameraOffset[0],
        Math.max(0.35, target[1] + part.cameraOffset[1]),
        target[2] + part.cameraOffset[2],
      ];
      setCameraGoal((prev) => ({ position, target, seq: (prev?.seq ?? 0) + 1 }));
    },
    []
  );

  const handleSelectPart = useCallback(
    (partId: string | null) => {
      setSelectedPartId(partId);
      if (partId) {
        const part = INITIAL_PARTS.find((p) => p.id === partId);
        if (part) {
          // Ensure system is visible when selecting from list
          setVisibleSystems((prev) => (prev[part.system] ? prev : { ...prev, [part.system]: true }));
          // If clicking an engine/internal component while in solid mode, auto-open bonnet or switch to X-Ray for visibility!
          if (bodyMode === 'solid' && part.system !== 'body' && part.system !== 'brakes') {
            if (
              part.system === 'engine' ||
              part.id === 'battery-12v' ||
              part.id === 'coolant-expansion' ||
              part.id === 'radiator-fan'
            ) {
              setBonnetOpen(true);
            } else {
              setBodyMode('xray');
            }
          }
          flyToPart(partId, explodeAmount);
        }
      } else {
        setIsolatedPartId(null);
      }
    },
    [bodyMode, explodeAmount, flyToPart]
  );

  const handlePresetSelect = useCallback((preset: CameraPreset) => {
    setCameraGoal((prev) => ({
      position: preset.position,
      target: preset.target,
      seq: (prev?.seq ?? 0) + 1,
    }));
    if (preset.id === 'engine') {
      setBonnetOpen(true);
    }
    if (preset.id === 'underbody' || preset.id === 'top') {
      setBodyMode('xray');
    }
  }, []);

  /** AI Stage Director — lets Gemini control the 3D Twingo II live! */
  const handleApplyAiSceneAction = useCallback(
    (action: AiSceneAction, stepNotice?: string) => {
      const nextExplode =
        typeof action.explodeAmount === 'number' ? action.explodeAmount : explodeAmount;

      if (action.bodyMode) setBodyMode(action.bodyMode);
      if (typeof action.bonnetOpen === 'boolean') setBonnetOpen(action.bonnetOpen);
      if (typeof action.explodeAmount === 'number') setExplodeAmount(action.explodeAmount);

      if (action.partId) {
        const part = INITIAL_PARTS.find((p) => p.id === action.partId);
        if (part) {
          setVisibleSystems((prev) => (prev[part.system] ? prev : { ...prev, [part.system]: true }));
          setSelectedPartId(part.id);
          setIsolatedPartId(action.isolatePart ? part.id : null);
          flyToPart(part.id, nextExplode);
        }
      } else if (action.cameraPreset) {
        const preset = CAMERA_PRESETS.find((c) => c.id === action.cameraPreset);
        if (preset) handlePresetSelect(preset);
        if (action.isolatePart === false) setIsolatedPartId(null);
      }

      if (stepNotice) {
        showToast(`3D Guide: ${stepNotice}`);
      }
    },
    [explodeAmount, flyToPart, handlePresetSelect, showToast]
  );

  // Keyboard shortcuts for fast garage navigation
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const tag = (ev.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (ev.key === 'x' || ev.key === 'X') {
        setBodyMode((m) => (m === 'solid' ? 'xray' : m === 'xray' ? 'hidden' : 'solid'));
      } else if (ev.key === 'b' || ev.key === 'B') {
        setBonnetOpen((o) => !o);
      } else if (ev.key === 'e' || ev.key === 'E') {
        setExplodeAmount((v) => (v > 0.1 ? 0 : 0.85));
      } else if (ev.key === 'l' || ev.key === 'L') {
        setShowLabels((s) => !s);
      } else if (ev.key === 'a' || ev.key === 'A') {
        setAiOpen((o) => !o);
      } else if (ev.key === 'Escape') {
        setIsolatedPartId(null);
        setSpecsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const studiedPartIds = useMemo(() => {
    const set = new Set<string>();
    Object.entries(trainingState.customizations).forEach(([id, c]) => {
      if (c.studied) set.add(id);
    });
    return set;
  }, [trainingState]);

  const customizedPartIds = useMemo(() => {
    const set = new Set<string>();
    Object.entries(trainingState.customizations).forEach(([id, c]) => {
      if (
        c.internNotes !== undefined ||
        (c.customSteps && c.customSteps.length > 0) ||
        (c.customTorqueSpecs && c.customTorqueSpecs.length > 0)
      ) {
        set.add(id);
      }
    });
    return set;
  }, [trainingState]);

  const updatePartCustomization = useCallback((partId: string, patch: Partial<PartCustomization>) => {
    setTrainingState((prev) => ({
      ...prev,
      customizations: {
        ...prev.customizations,
        [partId]: {
          ...(prev.customizations[partId] ?? {}),
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const resetPartCustomization = useCallback(
    (partId: string) => {
      setTrainingState((prev) => {
        const next = { ...prev.customizations };
        delete next[partId];
        return { ...prev, customizations: next };
      });
      showToast('Part reset to workshop defaults');
    },
    [showToast]
  );

  const handleExportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(trainingState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `twingo-2012-intern-training-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported training notes & progress (.json)');
  }, [trainingState, showToast]);

  const handleImportJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result)) as InternTrainingState;
          if (!parsed || typeof parsed !== 'object' || !parsed.customizations) {
            throw new Error('Invalid format');
          }
          setTrainingState(parsed);
          showToast('Imported training pack successfully!');
        } catch {
          showToast('Could not read file — please select a valid training .json export.');
        }
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const selectedPart = selectedPartId
    ? INITIAL_PARTS.find((p) => p.id === selectedPartId) ?? null
    : null;

  return (
    <div className="app-shell">
      <TopToolbar
        bodyMode={bodyMode}
        onBodyModeChange={setBodyMode}
        paintColor={paintColor}
        onPaintColorChange={setPaintColor}
        explodeAmount={explodeAmount}
        onExplodeChange={setExplodeAmount}
        bonnetOpen={bonnetOpen}
        onToggleBonnet={() => setBonnetOpen((o) => !o)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((s) => !s)}
        studiedCount={studiedPartIds.size}
        totalCount={INITIAL_PARTS.length}
        aiOpen={aiOpen}
        onToggleAi={() => setAiOpen((o) => !o)}
        onOpenSpecsModal={() => setSpecsModalOpen(true)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />

      <main className="workspace-main">
        <SystemsSidebar
          parts={INITIAL_PARTS}
          visibleSystems={visibleSystems}
          selectedPartId={selectedPartId}
          studiedPartIds={studiedPartIds}
          customizedPartIds={customizedPartIds}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((c) => !c)}
          onToggleSystem={(sys) =>
            setVisibleSystems((prev) => ({ ...prev, [sys]: !prev[sys] }))
          }
          onIsolateSystem={(sys) => {
            const next: Record<SystemId, boolean> = {
              body: false,
              engine: false,
              drivetrain: false,
              cooling: false,
              brakes: false,
              suspension: false,
              electrical: false,
            };
            next[sys] = true;
            setVisibleSystems(next);
            if (sys !== 'body') setBodyMode('hidden');
            setIsolatedPartId(null);
          }}
          onShowAllSystems={() => {
            setVisibleSystems({
              body: true,
              engine: true,
              drivetrain: true,
              cooling: true,
              brakes: true,
              suspension: true,
              electrical: true,
            });
            setBodyMode('xray');
          }}
          onSelectPart={(id) => handleSelectPart(id)}
        />

        <div className="viewport-stage">
          <CarViewport
            parts={INITIAL_PARTS}
            bodyMode={bodyMode}
            paintColor={paintColor}
            explodeAmount={explodeAmount}
            bonnetOpen={bonnetOpen}
            showLabels={showLabels}
            visibleSystems={visibleSystems}
            selectedPartId={selectedPartId}
            isolatedPartId={isolatedPartId}
            cameraGoal={cameraGoal}
            studiedPartIds={studiedPartIds}
            onSelectPart={handleSelectPart}
            onPresetSelect={handlePresetSelect}
            presets={CAMERA_PRESETS}
          />

          <AiMentorPanel
            open={aiOpen}
            onClose={() => setAiOpen(false)}
            onApplySceneAction={handleApplyAiSceneAction}
            viewerContext={{
              selectedPartId,
              bodyMode,
              explodeAmount,
              bonnetOpen,
              studiedPartIds: Array.from(studiedPartIds),
            }}
          />
        </div>

        {selectedPart && (
          <PartInspector
            part={selectedPart}
            customization={trainingState.customizations[selectedPart.id] ?? {}}
            isIsolated={isolatedPartId === selectedPart.id}
            onClose={() => {
              setSelectedPartId(null);
              setIsolatedPartId(null);
            }}
            onFocusCamera={() => flyToPart(selectedPart.id, explodeAmount)}
            onToggleIsolate={() =>
              setIsolatedPartId((curr) => (curr === selectedPart.id ? null : selectedPart.id))
            }
            onUpdateCustomization={(patch) => updatePartCustomization(selectedPart.id, patch)}
            onResetPartCustomization={() => resetPartCustomization(selectedPart.id)}
          />
        )}
      </main>

      {/* Quick Vehicle Specs Modal */}
      {specsModalOpen && (
        <div className="modal-backdrop" onClick={() => setSpecsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-row">
                <Wrench size={18} className="accent-yellow" />
                <div>
                  <h2>2012 Renault Twingo II — Workshop Spec Sheet</h2>
                  <p>1.2 16V (D4F 770/772) • 5-Speed Manual (JH1) • Phase 2</p>
                </div>
              </div>
              <button type="button" className="ghost-icon-btn" onClick={() => setSpecsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-grid">
              <div className="modal-panel">
                <h3>Vehicle &amp; Chassis</h3>
                <dl>
                  <div><dt>Chassis Code</dt><dd>{VEHICLE_INFO.chassisCode}</dd></div>
                  <div><dt>Engine</dt><dd>{VEHICLE_INFO.engineCode}</dd></div>
                  <div><dt>Displacement</dt><dd>{VEHICLE_INFO.displacement}</dd></div>
                  <div><dt>Output</dt><dd>{VEHICLE_INFO.power}</dd></div>
                  <div><dt>Gearbox</dt><dd>{VEHICLE_INFO.gearbox}</dd></div>
                  <div><dt>Dimensions</dt><dd>{VEHICLE_INFO.dimensions}</dd></div>
                  <div><dt>Wheelbase</dt><dd>{VEHICLE_INFO.wheelbase}</dd></div>
                </dl>
              </div>

              <div className="modal-panel">
                <h3>Service Capacities &amp; Key Torques</h3>
                <dl>
                  <div><dt>Engine Oil</dt><dd>4.0 L • 5W-30 / 5W-40 RN0700 (8mm sq. plug: 20 Nm)</dd></div>
                  <div><dt>Gearbox Oil (JH1)</dt><dd>~2.8 L • 75W-80 API GL-4 (Elf NFJ/NFX)</dd></div>
                  <div><dt>Coolant</dt><dd>5.5–6.0 L • Renault Glaceol RX Type D</dd></div>
                  <div><dt>Spark Plugs</dt><dd>M12×1.25 • 14mm thin-wall • 20–25 Nm</dd></div>
                  <div><dt>Timing Belt</dt><dd>Interference! Tensioner 24 Nm • Crank 40 Nm + 70°</dd></div>
                  <div><dt>Wheel Bolts</dt><dd>4×100 PCD • 105–110 Nm (Star sequence)</dd></div>
                  <div><dt>12V Battery</dt><dd>L1 LOW-PROFILE (175 mm max height!) • 47–53 Ah</dd></div>
                </dl>
              </div>
            </div>

            <div className="modal-footer">
              <div className="shortcuts-bar">
                <span><kbd>X</kbd> Body Mode</span>
                <span><kbd>B</kbd> Pop Bonnet</span>
                <span><kbd>E</kbd> Explode</span>
                <span><kbd>L</kbd> 3D Pins</span>
                <span><kbd>Esc</kbd> Clear Isolate</span>
              </div>
              <button type="button" className="primary-sm-btn" onClick={() => setSpecsModalOpen(false)}>
                Back to 3D Bay
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast-pill">{toast}</div>}
    </div>
  );
};

export default App;
