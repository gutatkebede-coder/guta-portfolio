import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AssistantAnswer, answerPortfolioQuestion, makeQuestionEmail } from '../data/assistant-knowledge';
import { isPortfolioQuestion } from '../../server/urji-public-context.mjs';
import '../styles/portfolio-assistant.css';

type ChatMessage = { id: number; role: 'visitor' | 'assistant'; text: string; answer?: AssistantAnswer; question?: string; kind?: 'ai' | 'web' | 'portfolio' | 'local' | 'reference' };
const initialMessage: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hello! I’m Urji, your AI assistant for Guta’s portfolio and beyond. Ask me about mathematics, science, coding, the world, or Guta’s work. I’ll use public portfolio information, AI knowledge, and live web search when helpful.',
};
const suggestions = [
  'Tell me about Guta',
  'What are his honors?',
  'Explain the Doppler effect',
  'What is the latest NASA news?',
];

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M20.7 12a8.7 8.7 0 0 1-8.7 8.7 9 9 0 0 1-4-.9L3 21l1.2-4.9A8.7 8.7 0 1 1 20.7 12Z"/>
    <path d="M8 10h8M8 14h5"/>
  </svg>
);

const PortfolioAssistant: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [draft, setDraft] = useState('');
  const [webStatus, setWebStatus] = useState<'checking' | 'ready' | 'unavailable'>('checking');
  const [busy, setBusy] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const id = useRef(1);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    if (!open) return;
    let active = true;
    fetch('/api/urji-web', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active) setWebStatus(data?.enabled === true ? 'ready' : 'unavailable'); })
      .catch(() => { if (active) setWebStatus('unavailable'); });
    return () => { active = false; };
  }, [open]);

  useEffect(() => {
    if (open && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, open, busy]);

  const close = (focusLauncher = true) => {
    setOpen(false);
    if (focusLauncher) launcherRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open]);

  const submit = async (question: string) => {
    const value = question.trim().slice(0, 350);
    if (!value || busy) return;
    const visitorId = id.current++;
    const answerId = id.current++;
    setDraft('');
    inputRef.current?.focus();
    setMessages((previous) => [...previous, { id: visitorId, role: 'visitor', text: value }]);
    const localFallback = (notice: string) => {
      const canAnswerLocally = isPortfolioQuestion(value) || /^(?:hello|hi|hey|thank you|thanks)[!.?\s]*$/i.test(value);
      if (canAnswerLocally) {
        const answer = answerPortfolioQuestion(value);
        setMessages(previous => [...previous, { id: answerId, role: 'assistant', kind: 'local', text: `${notice}\n\n${answer.text}`, answer, question: value }]);
      } else setMessages(previous => [...previous, { id: answerId, role: 'assistant', kind: 'local', text: notice }]);
    };
    if (webStatus !== 'ready') {
      localFallback('AI is temporarily unavailable. Please try again later.');
      return;
    }
    setBusy(true);
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 28000);
    try {
      const response = await fetch('/api/urji-web', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: value, mode: 'smart' }),
        signal: controller.signal,
      });
      const payload = await response.json();
      if (requestRef.current !== controller) return;
      const text = response.ok && typeof payload.text === 'string' ? payload.text :
        typeof payload.error === 'string' ? payload.error : 'AI answers are temporarily unavailable.';
      if (!response.ok && (response.status === 429 || response.status === 503)) {
        localFallback(text);
        return;
      }
      const kind: ChatMessage['kind'] = payload.kind === 'web' || payload.kind === 'portfolio' || payload.kind === 'reference' ? payload.kind : 'ai';
      const links = response.ok && Array.isArray(payload.sources) ?
        payload.sources.filter((source: { href?: unknown; label?: unknown }) => typeof source.href === 'string' && (/^https?:\/\//i.test(source.href) || /^\/(?:about|projects|research|honors|skills|journey|contact)$/.test(source.href)) && typeof source.label === 'string') : [];
      const answer = { text, links, needsHandoff: response.ok && kind === 'portfolio' && payload.needsHandoff === true };
      setMessages((previous) => [...previous, { id: answerId, role: 'assistant', kind, text, answer, question: value }]);
    } catch {
      if (requestRef.current === controller) localFallback('AI answers are temporarily unavailable. Please try again later.');
    } finally {
      window.clearTimeout(timeout);
      if (requestRef.current === controller) {
        requestRef.current = null;
        setBusy(false);
        inputRef.current?.focus();
      }
    }
  };
  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    void submit(draft);
  };

  const clearConversation = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setBusy(false);
    setMessages([initialMessage]);
    setDraft('');
    inputRef.current?.focus();
  };

  return (
    <div className="portfolio-assistant">
      {open && <section className="assistant-panel" id="portfolio-chat-panel" role="dialog" aria-label="Urji, automated portfolio assistant" aria-modal="false">
        <header className="assistant-header">
          <span className="assistant-avatar"><ChatIcon /></span>
          <div><h2>Urji</h2><p>AI assistant · Portfolio &amp; beyond</p></div>
          <button className="assistant-icon-button" type="button" aria-label="Reset conversation" title="Reset conversation" onClick={clearConversation}>↺</button>
          <button className="assistant-icon-button" type="button" aria-label="Close chat" title="Close chat" onClick={() => close()}>×</button>
        </header>
        <div className="assistant-mode-note" role="status">{webStatus === 'ready' ? 'Smart AI · Advanced reasoning · Web search when helpful' : webStatus === 'checking' ? 'Connecting to AI…' : 'AI offline · Public portfolio guide remains available'}</div>
        <div className="assistant-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" ref={logRef}>
          {messages.map((message) => (
            <div className={`assistant-message ${message.role}`} key={message.id}>
              <span className="assistant-sender">{message.role === 'visitor' ? 'You' : message.kind === 'reference' ? 'Urji · Source-backed answer' : message.kind === 'web' ? 'Urji · Web answer' : message.kind === 'portfolio' ? 'Urji · Portfolio AI' : message.kind === 'local' ? 'Urji · Local guide' : 'Urji · AI assistant'}</span>
              <p>{message.text}</p>
              {message.answer?.links?.length ? <div className="assistant-answer-links">
                {message.answer.links.map(({ href, label }) => href.startsWith('/') ?
                  <Link to={href} key={href} onClick={() => close(false)}>{label} ↗</Link> :
                  <a href={href} key={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
              </div> : null}
              {message.answer?.needsHandoff && message.question && (() => {
                const { mailto, gmail } = makeQuestionEmail(message.question);
                return <div className="assistant-handoff">
                  <p>Ask Guta directly. These options prepare a draft containing this question only.</p>
                  <a href={mailto} className="assistant-email-button">Open email draft ↗</a>
                  <a href={gmail} target="_blank" rel="noopener noreferrer">Open in Gmail ↗</a>
                  <small>Review and send it yourself; no message has been sent.</small>
                </div>;
              })()}
            </div>
          ))}
          {messages.length === 1 && <div className="assistant-suggestions">
            <p>Try asking</p>
            {suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => void submit(suggestion)}>{suggestion}</button>)}
          </div>}
          {busy && <p className="assistant-pending" role="status">Urji is thinking…</p>}
        </div>
        <form className="assistant-form" onSubmit={submitForm}>
          <label className="visually-hidden" htmlFor="portfolio-question">Ask a question</label>
          <input id="portfolio-question" ref={inputRef} type="text" value={draft} onChange={(event) => setDraft(event.currentTarget.value)} placeholder="Ask Urji anything…" maxLength={350} disabled={busy} autoComplete="off"/>
          <button type="submit" disabled={!draft.trim() || busy} aria-label="Send question"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 18-8-4 18-6-5-4 3 1-6z"/><path d="m8 13 9-6-6 9"/></svg></button>
        </form>
        <p className="assistant-disclaimer">Questions are sent to Groq AI and, when needed, web search. Do not enter sensitive details. AI can make mistakes; verify important answers.</p>
      </section>}
      <button ref={launcherRef} type="button" className="assistant-launcher" aria-expanded={open} aria-controls="portfolio-chat-panel" aria-label={open ? 'Close Urji assistant' : 'Open Urji assistant'} onClick={() => open ? close() : setOpen(true)}>
        <span className="assistant-launcher-icon"><ChatIcon /></span>
        <span className="assistant-launcher-text"><strong>{open ? 'Close assistant' : 'Ask Urji'}</strong><small>{open ? 'Back to portfolio' : 'Welcome! How can I help?'}</small></span>
      </button>
    </div>
  );
};

export default PortfolioAssistant;
