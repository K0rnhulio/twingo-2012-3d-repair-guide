import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  X,
  Play,
  Square,
  Eye,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  AiChatMessage,
  AiSceneAction,
  BodyDisplayMode,
} from '../types/vehicle';

interface AiMentorPanelProps {
  open: boolean;
  onClose: () => void;
  onApplySceneAction: (action: AiSceneAction, stepNotice?: string) => void;
  viewerContext: {
    selectedPartId: string | null;
    bodyMode: BodyDisplayMode;
    explodeAmount: number;
    bonnetOpen: boolean;
    studiedPartIds: string[];
  };
}

const QUICK_PROMPTS = [
  'Show me both coolant bleed screws & heater matrix pipes',
  'Trace the ABS brake lines & handbrake cables in 3D',
  'Where is the TDC crank sensor that causes hot no-start?',
  'Show me how to do an oil & filter change on this D4F',
  'Show me the A/C pipes, condenser & H/L service ports',
];

export const AiMentorPanel: React.FC<AiMentorPanelProps> = ({
  open,
  onClose,
  onApplySceneAction,
  viewerContext,
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; model: string }>({
    configured: true,
    model: 'gemini-3-flash-preview',
  });
  const [activeStepKey, setActiveStepKey] = useState<string | null>(null);
  const [playingTourMsgId, setPlayingTourMsgId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const tourTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.configured === 'boolean') {
          setAiStatus({ configured: d.configured, model: d.model || 'gemini-3-flash-preview' });
        }
      })
      .catch(() => {
        // Ignore
      });
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const stopTour = () => {
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setPlayingTourMsgId(null);
  };

  useEffect(() => {
    return () => stopTour();
  }, []);

  const runGuidedTour = (msg: AiChatMessage) => {
    if (!msg.walkthroughSteps || msg.walkthroughSteps.length === 0) return;
    if (playingTourMsgId === msg.id) {
      stopTour();
      return;
    }
    stopTour();
    setPlayingTourMsgId(msg.id);

    const steps = msg.walkthroughSteps;
    const playIdx = (idx: number) => {
      if (idx >= steps.length) {
        setPlayingTourMsgId(null);
        return;
      }
      const step = steps[idx];
      setActiveStepKey(`${msg.id}:${idx}`);
      onApplySceneAction(step.action, `${step.label}`);
      tourTimerRef.current = window.setTimeout(() => playIdx(idx + 1), 4200);
    };
    playIdx(0);
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    stopTour();
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          context: viewerContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }

      const botMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        immediateAction: data.immediateAction,
        walkthroughSteps: data.walkthroughSteps || [],
        model: data.model,
      };
      setMessages((prev) => [...prev, botMsg]);

      // Immediately direct the 3D Twingo II scene!
      if (botMsg.immediateAction) {
        onApplySceneAction(botMsg.immediateAction);
      } else if (botMsg.walkthroughSteps && botMsg.walkthroughSteps.length > 0) {
        setActiveStepKey(`${botMsg.id}:0`);
        onApplySceneAction(botMsg.walkthroughSteps[0].action, botMsg.walkthroughSteps[0].label);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? `Could not reach Gemini AI: ${err.message}`
              : 'Could not reach Gemini AI right now.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <section className="ai-drawer" aria-label="AI Mechanic Mentor">
      <div className="ai-header">
        <div className="ai-title-wrap">
          <div className="ai-badge-icon">
            <Sparkles size={15} />
          </div>
          <div>
            <h3>AI Mechanic Mentor</h3>
            <div className="ai-subline">
              <span className={`ai-dot ${aiStatus.configured ? 'ok' : 'off'}`} />
              <span>Vertex AI • {aiStatus.model}</span>
            </div>
          </div>
        </div>
        <div className="ai-head-actions">
          {messages.length > 0 && (
            <button
              type="button"
              className="ghost-icon-btn"
              onClick={() => {
                stopTour();
                setMessages([]);
                setActiveStepKey(null);
              }}
              title="Clear Chat"
            >
              <Trash2 size={14} />
            </button>
          )}
          <button type="button" className="ghost-icon-btn" onClick={onClose} title="Minimize AI Mentor">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="ai-messages" ref={listRef}>
        {messages.length === 0 && (
          <div className="ai-welcome">
            <p>
              Ask what you can service, diagnose, or study on the <strong>2012 Twingo II 1.2 16V D4F</strong> — I will
              explain the procedure and <strong>show you live in 3D</strong>!
            </p>
            <div className="ai-prompt-grid">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="ai-prompt-chip"
                  onClick={() => sendPrompt(q)}
                  disabled={loading}
                >
                  <Sparkles size={12} />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`ai-msg ${msg.role} ${msg.error ? 'error' : ''}`}>
            <div className="ai-msg-text">{msg.text}</div>

            {msg.role === 'assistant' && msg.walkthroughSteps && msg.walkthroughSteps.length > 0 && (
              <div className="ai-steps-box">
                <div className="ai-steps-head">
                  <span>3D Interactive Walkthrough</span>
                  <button
                    type="button"
                    className={`tour-btn ${playingTourMsgId === msg.id ? 'playing' : ''}`}
                    onClick={() => runGuidedTour(msg)}
                  >
                    {playingTourMsgId === msg.id ? (
                      <>
                        <Square size={10} /> Stop Tour
                      </>
                    ) : (
                      <>
                        <Play size={10} /> Play 3D Tour
                      </>
                    )}
                  </button>
                </div>

                <div className="ai-step-list">
                  {msg.walkthroughSteps.map((step, idx) => {
                    const key = `${msg.id}:${idx}`;
                    const isActive = activeStepKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`ai-step-btn ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          stopTour();
                          setActiveStepKey(key);
                          onApplySceneAction(step.action, step.label);
                        }}
                      >
                        <div className="ai-step-top">
                          <span className="ai-step-label">{step.label}</span>
                          <span className="ai-show-tag">
                            <Eye size={11} /> Show
                          </span>
                        </div>
                        {step.explanation && <div className="ai-step-desc">{step.explanation}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="ai-msg assistant loading">
            <Loader2 size={15} className="spin" />
            <span>Gemini is analyzing the Twingo II &amp; preparing the 3D view...</span>
          </div>
        )}
      </div>

      <form
        className="ai-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask what we can do or show in 3D..."
          disabled={loading}
        />
        <button type="submit" className="ai-send-btn" disabled={loading || !input.trim()} title="Send to Gemini">
          <Send size={14} />
        </button>
      </form>
    </section>
  );
};
