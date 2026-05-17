import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, BookOpen, ChevronDown, Loader } from 'lucide-react';
import { api, FAILURE_MODES } from '../lib/api';

const QUICK_PROMPTS = [
  { label: 'Tool wear troubleshooting', q: 'How do I troubleshoot tool wear failure?', mode: 'TWF' },
  { label: 'Overheating inspection', q: 'What should I inspect for overheating and heat dissipation failure?', mode: 'HDF' },
  { label: 'High torque & tool wear risk', q: 'Explain the relationship between high torque and tool wear risk.', mode: null },
  { label: 'First technician steps', q: 'What manual steps should a technician check first when a machine triggers a high-risk alert?', mode: null },
];

function Message({ msg }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
        gap: 10,
        marginBottom: 16,
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: msg.role === 'user' ? 'var(--bg-subtle)' : 'rgba(34,211,238,0.12)',
        border: `1px solid ${msg.role === 'user' ? 'var(--bg-border)' : 'rgba(34,211,238,0.25)'}`,
      }}>
        {msg.role === 'user'
          ? <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>T</span>
          : <Bot size={13} style={{ color: 'var(--cyan)' }} />
        }
      </div>

      <div style={{ flex: 1, maxWidth: '80%' }}>
        <div style={{
          background: msg.role === 'user' ? 'var(--bg-card)' : 'var(--bg-elevated)',
          border: '1px solid var(--bg-border)',
          borderRadius: msg.role === 'user' ? '6px 2px 6px 6px' : '2px 6px 6px 6px',
          padding: '10px 14px',
        }}>
          <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.65, margin: 0 }}>
            {msg.content}
          </p>
        </div>

        {/* Sources */}
        {msg.sources?.length > 0 && (
          <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 4, border: '1px solid var(--bg-border)' }}>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono', marginBottom: 4 }}>
              SOURCES — {msg.chunks_used} chunks
            </div>
            {msg.sources.map((s, i) => (
              <div key={i} style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 2 }}>
                <BookOpen size={9} style={{ color: 'var(--text-muted)', marginTop: 3, flexShrink: 0 }} />
                {s}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function CopilotPage() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [loading, setLoading] = useState(false);
  const [ragStatus, setRagStatus] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    api.getRagStatus().then(setRagStatus).catch(() => setRagStatus(null));

    const mode = searchParams.get('mode');
    const machine = searchParams.get('machine');
    if (mode) {
      setSelectedMode(mode);
      setInput(`Explain ${FAILURE_MODES[mode] || mode} and what a technician should do immediately.`);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (q = input, mode = selectedMode) => {
    if (!q.trim() || loading) return;
    const userMsg = { role: 'user', content: q };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.askCopilot({ question: q, failure_mode: mode || undefined });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.answer || 'No answer returned.',
        sources: res.sources || [],
        chunks_used: res.chunks_used || 0,
      }]);
    } catch {
      // Fallback demo answer
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `[Demo mode] The Maintenance Copilot requires a backend connection. In production, this would draw from Siemens 802D diagnostics, Fanuc 0i-Mate MD, and FU321M milling machine manuals to answer: "${q}"`,
        sources: ['Siemens 802D sl Service Manual', 'Fanuc 0i-Mate MD Maintenance Manual'],
        chunks_used: 4,
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Sidebar: quick prompts */}
      <div style={{
        width: 240,
        borderRight: '1px solid var(--bg-border)',
        background: 'var(--bg-surface)',
        padding: '14px 12px',
        overflowY: 'auto',
        flexShrink: 0,
      }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'IBM Plex Mono', marginBottom: 10 }}>
          QUICK PROMPTS
        </div>
        {QUICK_PROMPTS.map((p, i) => (
          <button
            key={i}
            onClick={() => { setSelectedMode(p.mode || ''); sendMessage(p.q, p.mode || ''); }}
            style={{
              width: '100%', textAlign: 'left',
              padding: '8px 10px', marginBottom: 4,
              background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
              borderRadius: 5, color: 'var(--text-secondary)',
              fontSize: 12, cursor: 'pointer', lineHeight: 1.4,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--bg-subtle)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--bg-border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            {p.label}
          </button>
        ))}

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--bg-border)' }}>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'IBM Plex Mono', marginBottom: 10 }}>
            CONTEXT FILTER
          </div>
          <select
            value={selectedMode}
            onChange={e => setSelectedMode(e.target.value)}
            style={{
              width: '100%', padding: '6px 8px',
              background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
              borderRadius: 4, color: 'var(--text-secondary)', fontSize: 12,
              cursor: 'pointer', outline: 'none',
            }}
          >
            <option value="">All failure modes</option>
            {Object.entries(FAILURE_MODES).map(([k, v]) => (
              <option key={k} value={k}>{k} — {v}</option>
            ))}
          </select>
        </div>

        {ragStatus && (
          <div style={{ marginTop: 14, padding: '10px', background: 'var(--bg-card)', border: '1px solid var(--bg-border)', borderRadius: 5 }}>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono', marginBottom: 6 }}>
              RAG STATUS
            </div>
            <div style={{ fontSize: 11, color: '#4ade80' }}>● Ready</div>
            {ragStatus.documents && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{ragStatus.documents} docs indexed</div>}
          </div>
        )}
      </div>

      {/* Main chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--bg-border)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bot size={14} style={{ color: 'var(--cyan)' }} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Maintenance Copilot</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono' }}>
              RAG · Siemens 802D · Fanuc 0i-Mate · FU321M
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', paddingTop: 60, color: 'var(--text-muted)' }}>
              <Bot size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Failure alerts paired with technician guidance.</p>
              <p style={{ fontSize: 12 }}>Ask a maintenance question or use a quick prompt.</p>
            </div>
          )}
          {messages.map((msg, i) => <Message key={i} msg={msg} />)}
          {loading && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
              <Loader size={13} style={{ animation: 'spin 1s linear infinite' }} />
              Consulting manuals...
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--bg-border)', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about a failure mode, sensor reading, or maintenance procedure..."
              style={{
                flex: 1, padding: '10px 14px',
                background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
                borderRadius: 5, color: 'var(--text-primary)', fontSize: 13,
                outline: 'none', fontFamily: 'DM Sans, sans-serif',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(34,211,238,0.4)'}
              onBlur={e => e.target.style.borderColor = 'var(--bg-border)'}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                padding: '10px 14px',
                background: loading || !input.trim() ? 'var(--bg-card)' : 'rgba(34,211,238,0.12)',
                border: `1px solid ${loading || !input.trim() ? 'var(--bg-border)' : 'rgba(34,211,238,0.3)'}`,
                borderRadius: 5,
                color: loading || !input.trim() ? 'var(--text-dim)' : 'var(--cyan)',
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 12, fontWeight: 600,
                transition: 'all 0.15s',
              }}
            >
              <Send size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
