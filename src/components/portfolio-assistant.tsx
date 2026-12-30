import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AssistantAnswer, answerPortfolioQuestion, makeQuestionEmail } from '../data/assistant-knowledge';
import '../styles/portfolio-assistant.css';

type ChatMessage = { id: number; role: 'visitor' | 'assistant'; text: string; answer?: AssistantAnswer; question?: string; web?: boolean };
const initialMessage: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hello, and welcome to Guta’s portfolio! I\'m Urji, his automated portfolio guide. Ask me about his academic journey, mathematics, projects, research or honors. If I don\'t know something, I can help you contact Guta directly.',
};
const suggestions = [
  'Tell me about Guta',
  'What are his honors?',
  'What does he research?',
  'How can I contact Guta?',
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
  const [mode, setMode] = useState<'portfolio' | 'web'>('portfolio');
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
    const value = question.trim().slice(0, mode === 'web' ? 350 : 500);
    if (!value || busy) return;
    const visitorId = id.current++;
    const answerId = id.current++;
    setDraft('');
    inputRef.current?.focus();

    if (mode === 'portfolio') {
      const answer = answerPortfolioQuestion(value);
      setMessages((previous) => [
        ...previous,
        { id: visitorId, role: 'visitor', text: value },
        { id: answerId, role: 'assistant', text: answer.text, answer, question: value },
      ]);
      return;
    }

    setMessages((previous) => [...previous, { id: visitorId, role: 'visitor', text: value, web: true }]);
    if (webStatus !== 'ready') {
      setMessages((previous) => [...previous, { id: answerId, role: 'assistant', web: true, text: 'Web answers are not connected yet. Use Portfolio mode for questions about Guta.' }]);
      return;
    }
    setBusy(true);
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 28000);
    try {
      const response = await fetch('/api/urji-web', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: value }),
        signal: controller.signal,
      });
      const payload = await response.json();
      if (requestRef.current !== controller) return;
      const text = response.ok && typeof payload.text === 'string' ? payload.text :
        typeof payload.error === 'string' ? payload.error : 'Web answers are temporarily unavailable.';
      const links = response.ok && Array.isArray(payload.sources) ?
        payload.sources.filter((source: { href?: unknown; label?: unknown }) => typeof source.href === 'string' && /^https?:\/\//i.test(source.href) && typeof source.label === 'string') : [];
      setMessages((previous) => [...previous, { id: answerId, role: 'assistant', web: true, text, answer: { text, links } }]);
    } catch {
      if (requestRef.current === controller) setMessages((previous) => [...previous, { id: answerId, role: 'assistant', web: true, text: 'Web answers are temporarily unavailable. Please try again later.' }]);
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
          <div><h2>Urji</h2><p>Automated portfolio &amp; web guide</p></div>
          <button className="assistant-icon-button" type="button" aria-label="Reset conversation" title="Reset conversation" onClick={clearConversation}>↺</button>
          <button className="assistant-icon-button" type="button" aria-label="Close chat" title="Close chat" onClick={() => close()}>×</button>
        </header>
        <div className="assistant-modes" role="group" aria-label="Question mode">
          <button type="button" aria-pressed={mode === 'portfolio'} disabled={busy} onClick={() => { setMode('portfolio'); setDraft(''); }}>Portfolio</button>
          <button type="button" aria-pressed={mode === 'web'} disabled={busy} onClick={() => { setMode('web'); setDraft(''); }}>Web Search {webStatus !== 'ready' && <small>· Setup pending</small>}</button>
        </div>
        {mode === 'web' && <p className="assistant-mode-note">{webStatus === 'ready' ? 'General public questions are sent to Groq AI and its configured web search service. Do not enter personal or sensitive information. Answers include source links.' : 'Web answers are not connected yet. Portfolio mode is available without limits.'}</p>}
        <div className="assistant-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" ref={logRef}>
          {messages.map((message) => (
            <div className={`assistant-message ${message.role}`} key={message.id}>
              <span className="assistant-sender">{message.role === 'visitor' ? 'You' : message.web ? 'Urji · Web answer' : 'Urji · Portfolio guide'}</span>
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
          {messages.length === 1 && mode === 'portfolio' && <div className="assistant-suggestions">
            <p>Try asking</p>
            {suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => void submit(suggestion)}>{suggestion}</button>)}
          </div>}
          {busy && <p className="assistant-pending" role="status">Searching the web…</p>}
        </div>
        <form className="assistant-form" onSubmit={submitForm}>
          <label className="visually-hidden" htmlFor="portfolio-question">Ask a question</label>
          <input id="portfolio-question" ref={inputRef} type="text" value={draft} onChange={(event) => setDraft(event.currentTarget.value)} placeholder={mode === 'web' ? 'Ask a general question…' : 'Ask about the portfolio…'} maxLength={mode === 'web' ? 350 : 500} disabled={busy || (mode === 'web' && webStatus !== 'ready')} autoComplete="off"/>
          <button type="submit" disabled={!draft.trim() || busy || (mode === 'web' && webStatus !== 'ready')} aria-label="Send question"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 18-8-4 18-6-5-4 3 1-6z"/><path d="m8 13 9-6-6 9"/></svg></button>
        </form>
        <p className="assistant-disclaimer">Portfolio chat uses public facts. Only Web Search questions are sent to external AI/search services; do not share sensitive details.</p>
      </section>}
      <button ref={launcherRef} type="button" className="assistant-launcher" aria-expanded={open} aria-controls="portfolio-chat-panel" aria-label={open ? 'Close Urji assistant' : 'Open Urji assistant'} onClick={() => open ? close() : setOpen(true)}>
        <span className="assistant-launcher-icon"><ChatIcon /></span>
        <span className="assistant-launcher-text"><strong>{open ? 'Close assistant' : 'Ask Urji'}</strong><small>{open ? 'Back to portfolio' : 'Welcome! How can I help?'}</small></span>
      </button>
    </div>
  );
};

export default PortfolioAssistant;
