import React, { useEffect, useState } from 'react';
import {
  X,
  Crosshair,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Gauge,
  ClipboardList,
  PenLine,
  HelpCircle,
  Plus,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { PartCustomization, RepairStep, TorqueSpec, VehiclePart } from '../types/vehicle';
import { SYSTEMS } from '../data/twingoParts';

interface PartInspectorProps {
  part: VehiclePart;
  customization: PartCustomization;
  isIsolated: boolean;
  onClose: () => void;
  onFocusCamera: () => void;
  onToggleIsolate: () => void;
  onUpdateCustomization: (patch: Partial<PartCustomization>) => void;
  onResetPartCustomization: () => void;
}

type InspectorTab = 'specs' | 'repair' | 'intern' | 'quiz';

export const PartInspector: React.FC<PartInspectorProps> = ({
  part,
  customization,
  isIsolated,
  onClose,
  onFocusCamera,
  onToggleIsolate,
  onUpdateCustomization,
  onResetPartCustomization,
}) => {
  const [tab, setTab] = useState<InspectorTab>('specs');
  const [noteDraft, setNoteDraft] = useState(customization.internNotes ?? part.internNotes);
  const [newFastener, setNewFastener] = useState('');
  const [newTorque, setNewTorque] = useState('');
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDetail, setNewStepDetail] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  useEffect(() => {
    setNoteDraft(customization.internNotes ?? part.internNotes);
    setSelectedAnswer(null);
  }, [part.id, customization.internNotes, part.internNotes]);

  const sys = SYSTEMS.find((s) => s.id === part.system);
  const mergedTorque: TorqueSpec[] = [...part.torqueSpecs, ...(customization.customTorqueSpecs ?? [])];
  const mergedSteps: RepairStep[] = [...part.repairSteps, ...(customization.customSteps ?? [])];
  const completedStepIds = new Set(customization.completedStepIds ?? []);
  const isStudied = Boolean(customization.studied);

  const toggleStepDone = (stepId: string) => {
    const next = new Set(completedStepIds);
    if (next.has(stepId)) next.delete(stepId);
    else next.add(stepId);
    onUpdateCustomization({ completedStepIds: Array.from(next) });
  };

  const handleSaveNote = () => {
    onUpdateCustomization({ internNotes: noteDraft });
  };

  const handleAddTorque = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFastener.trim() || !newTorque.trim()) return;
    const current = customization.customTorqueSpecs ?? [];
    onUpdateCustomization({
      customTorqueSpecs: [...current, { fastener: newFastener.trim(), value: newTorque.trim(), note: 'Intern added' }],
    });
    setNewFastener('');
    setNewTorque('');
  };

  const handleRemoveCustomTorque = (idx: number) => {
    const current = [...(customization.customTorqueSpecs ?? [])];
    current.splice(idx, 1);
    onUpdateCustomization({ customTorqueSpecs: current });
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim() || !newStepDetail.trim()) return;
    const current = customization.customSteps ?? [];
    onUpdateCustomization({
      customSteps: [
        ...current,
        {
          id: `custom-${Date.now()}`,
          title: newStepTitle.trim(),
          detail: newStepDetail.trim(),
        },
      ],
    });
    setNewStepTitle('');
    setNewStepDetail('');
  };

  const handleRemoveCustomStep = (id: string) => {
    const current = (customization.customSteps ?? []).filter((s) => s.id !== id);
    onUpdateCustomization({ customSteps: current });
  };

  const handleQuizSelect = (idx: number) => {
    setSelectedAnswer(idx);
    if (idx === part.quiz.correctIndex) {
      onUpdateCustomization({ quizPassed: true, studied: true });
    }
  };

  return (
    <aside className="inspector">
      {/* Header */}
      <div className="inspector-header">
        <div className="inspector-meta-row">
          <span className="sys-pill" style={{ borderColor: sys?.color, color: sys?.color }}>
            {sys?.shortName}
          </span>
          <span className="code-pill">{part.code}</span>
          <span className={`diff-pill diff-${part.difficulty.toLowerCase()}`}>{part.difficulty}</span>
          <button type="button" className="ghost-icon-btn ml-auto" onClick={onClose} title="Close Inspector">
            <X size={16} />
          </button>
        </div>

        <h2 className="inspector-title">{part.name}</h2>

        <div className="inspector-submeta">
          <span>⏱ {part.estimatedTime}</span>
          <span>•</span>
          <span>🔄 {part.serviceInterval}</span>
        </div>

        {/* Action Buttons */}
        <div className="inspector-actions">
          <button type="button" className="action-btn" onClick={onFocusCamera}>
            <Crosshair size={14} /> Focus 3D
          </button>
          <button
            type="button"
            className={`action-btn ${isIsolated ? 'active-cyan' : ''}`}
            onClick={onToggleIsolate}
          >
            <Eye size={14} /> {isIsolated ? 'Show All' : 'Isolate'}
          </button>
          <button
            type="button"
            className={`action-btn ${isStudied ? 'active-green' : ''}`}
            onClick={() => onUpdateCustomization({ studied: !isStudied })}
          >
            <CheckCircle2 size={14} /> {isStudied ? 'Studied' : 'Mark Studied'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inspector-tabs">
        <button type="button" className={tab === 'specs' ? 'active' : ''} onClick={() => setTab('specs')}>
          <Gauge size={13} /> Specs
        </button>
        <button type="button" className={tab === 'repair' ? 'active' : ''} onClick={() => setTab('repair')}>
          <ClipboardList size={13} /> Repair ({completedStepIds.size}/{mergedSteps.length})
        </button>
        <button type="button" className={tab === 'intern' ? 'active' : ''} onClick={() => setTab('intern')}>
          <PenLine size={13} /> Edit Notes
        </button>
        <button type="button" className={tab === 'quiz' ? 'active' : ''} onClick={() => setTab('quiz')}>
          <HelpCircle size={13} /> Quiz {customization.quizPassed ? '✓' : ''}
        </button>
      </div>

      {/* Tab Content */}
      <div className="inspector-body">
        {tab === 'specs' && (
          <div className="tab-stack">
            <p className="part-summary">{part.summary}</p>

            {/* Safety Warnings */}
            {part.safetyWarnings.length > 0 && (
              <div className="warning-card">
                <div className="warning-head">
                  <AlertTriangle size={14} />
                  <span>Workshop Safety Callouts</span>
                </div>
                <ul>
                  {part.safetyWarnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Torque Specifications */}
            <section className="spec-section">
              <h3>Torque Specifications</h3>
              <div className="torque-list">
                {mergedTorque.map((t, i) => (
                  <div key={i} className="torque-row">
                    <div>
                      <div className="torque-fastener">{t.fastener}</div>
                      {t.note && <div className="torque-note">{t.note}</div>}
                    </div>
                    <div className="torque-value">{t.value}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Technical Specs */}
            <section className="spec-section">
              <h3>Technical Specifications</h3>
              <div className="kv-grid">
                {Object.entries(part.specs).map(([k, v]) => (
                  <div key={k} className="kv-item">
                    <span className="kv-key">{k}</span>
                    <span className="kv-val">{v}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Tools */}
            <section className="spec-section">
              <h3>
                <Wrench size={13} /> Required Tools
              </h3>
              <div className="chip-list">
                {part.tools.map((tool, i) => (
                  <span key={i} className="tool-chip">
                    {tool}
                  </span>
                ))}
              </div>
            </section>

            {/* Common Twingo II Faults */}
            <section className="spec-section">
              <h3>Common 2012 Twingo II D4F Faults</h3>
              <ul className="fault-list">
                {part.commonFaults.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </section>

            {/* Mentor / Intern Shop Tip Preview */}
            <div className="shop-tip-box">
              <div className="shop-tip-head">
                <span>Shop &amp; Intern Note</span>
                <button type="button" onClick={() => setTab('intern')}>
                  Edit
                </button>
              </div>
              <p>{customization.internNotes ?? part.internNotes}</p>
            </div>
          </div>
        )}

        {tab === 'repair' && (
          <div className="tab-stack">
            <div className="repair-intro">
              Follow each step in order at the bay and check off as you complete them. Add your own custom steps under{' '}
              <button type="button" className="inline-link" onClick={() => setTab('intern')}>
                Edit Notes
              </button>
              .
            </div>
            <div className="step-list">
              {mergedSteps.map((step, index) => {
                const done = completedStepIds.has(step.id);
                return (
                  <label key={step.id} className={`step-card ${done ? 'done' : ''}`}>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleStepDone(step.id)}
                    />
                    <div className="step-content">
                      <div className="step-head">
                        <span className="step-num">STEP {index + 1}</span>
                        <span className="step-title">{step.title}</span>
                      </div>
                      <p className="step-detail">{step.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'intern' && (
          <div className="tab-stack">
            <div className="editor-banner">
              Changes save automatically in your browser. Use <strong>Export</strong> in the top bar anytime to back up
              or share your customized training guide!
            </div>

            {/* Editable Intern Note */}
            <section className="spec-section">
              <h3>Workshop &amp; Intern Training Notes</h3>
              <textarea
                className="note-textarea"
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onBlur={handleSaveNote}
                placeholder="Write your own tips, socket sizes, bolt lengths, or mistakes to remember..."
              />
              <div className="editor-row-end">
                <button type="button" className="primary-sm-btn" onClick={handleSaveNote}>
                  Save Note
                </button>
              </div>
            </section>

            {/* Add Custom Torque Spec */}
            <section className="spec-section">
              <h3>Add Custom Torque Spec</h3>
              <form className="inline-form" onSubmit={handleAddTorque}>
                <input
                  type="text"
                  placeholder="Fastener (e.g. Undertray bolt)"
                  value={newFastener}
                  onChange={(e) => setNewFastener(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Value (e.g. 12 Nm)"
                  value={newTorque}
                  onChange={(e) => setNewTorque(e.target.value)}
                  className="short-input"
                />
                <button type="submit" className="primary-sm-btn">
                  <Plus size={14} /> Add
                </button>
              </form>

              {(customization.customTorqueSpecs ?? []).length > 0 && (
                <div className="custom-list">
                  {(customization.customTorqueSpecs ?? []).map((t, i) => (
                    <div key={i} className="custom-row">
                      <span>
                        {t.fastener} — <strong>{t.value}</strong>
                      </span>
                      <button type="button" onClick={() => handleRemoveCustomTorque(i)} title="Remove">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Add Custom Repair Step */}
            <section className="spec-section">
              <h3>Add Custom Repair Step</h3>
              <form className="stack-form" onSubmit={handleAddStep}>
                <input
                  type="text"
                  placeholder="Step title (e.g. Mark connector orientation)"
                  value={newStepTitle}
                  onChange={(e) => setNewStepTitle(e.target.value)}
                />
                <textarea
                  rows={2}
                  placeholder="Detailed procedure note for next time..."
                  value={newStepDetail}
                  onChange={(e) => setNewStepDetail(e.target.value)}
                />
                <div className="editor-row-end">
                  <button type="submit" className="primary-sm-btn">
                    <Plus size={14} /> Append Repair Step
                  </button>
                </div>
              </form>

              {(customization.customSteps ?? []).length > 0 && (
                <div className="custom-list">
                  {(customization.customSteps ?? []).map((s) => (
                    <div key={s.id} className="custom-row">
                      <span>{s.title}</span>
                      <button type="button" onClick={() => handleRemoveCustomStep(s.id)} title="Remove">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="reset-zone">
              <button type="button" className="danger-ghost-btn" onClick={onResetPartCustomization}>
                <RotateCcw size={13} /> Reset this part to factory defaults
              </button>
            </div>
          </div>
        )}

        {tab === 'quiz' && (
          <div className="tab-stack">
            <div className="quiz-card">
              <div className="quiz-tag">INTERN KNOWLEDGE CHECK</div>
              <h3 className="quiz-question">{part.quiz.question}</h3>

              <div className="quiz-options">
                {part.quiz.options.map((opt, idx) => {
                  const picked = selectedAnswer === idx;
                  const isCorrect = idx === part.quiz.correctIndex;
                  let cls = 'quiz-opt';
                  if (selectedAnswer !== null) {
                    if (isCorrect) cls += ' correct';
                    else if (picked) cls += ' wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      onClick={() => handleQuizSelect(idx)}
                    >
                      <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div
                  className={`quiz-feedback ${
                    selectedAnswer === part.quiz.correctIndex ? 'ok' : 'err'
                  }`}
                >
                  <strong>
                    {selectedAnswer === part.quiz.correctIndex
                      ? 'Spot on! Marked as studied.'
                      : 'Not quite — review the workshop explanation:'}
                  </strong>
                  <p>{part.quiz.explanation}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
