import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AssistantAnswer, answerPortfolioQuestion, makeQuestionEmail } from '../data/assistant-knowledge';
import '../styles/portfolio-assistant.css';

type ChatMessage = { id: number; role: 'visitor' | 'assistant'; text: string; answer?: AssistantAnswer; question?: string };
const initialMessage: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hello, and welcome to Guta’s portfolio! I\'m his automated portfolio guide. Ask me about his academic journey, mathematics, projects, research or honors. If I don\'t know something, I can help you contact Guta directly.',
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
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const id = useRef(1);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, open]);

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

  const submit = (question: string) => {
    const value = question.trim().slice(0, 500);
    if (!value) return;
    const answer = answerPortfolioQuestion(value);
    const visitorId = id.current++;
    const answerId = id.current++;
    setMessages((previous) => [
      ...previous,
      { id: visitorId, role: 'visitor', text: value },
      { id: answerId, role: 'assistant', text: answer.text, answer, question: value },
    ]);
    setDraft('');
    inputRef.current?.focus();
  };
  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    submit(draft);
  };

  const clearConversation = () => {
    setMessages([initialMessage]);
    setDraft('');
    inputRef.current?.focus();
  };

  return (
    <div className="portfolio-assistant">
      {open && <section className="assistant-panel" id="portfolio-chat-panel" role="dialog" aria-label="Guta’s portfolio assistant" aria-modal="false">
        <header className="assistant-header">
          <span className="assistant-avatar"><ChatIcon /></span>
          <div><h2>Ask about Guta</h2><p>Automated portfolio guide</p></div>
          <button className="assistant-icon-button" type="button" aria-label="Reset conversation" title="Reset conversation" onClick={clearConversation}>↺</button>
          <button className="assistant-icon-button" type="button" aria-label="Close chat" title="Close chat" onClick={() => close()}>×</button>
        </header>
        <div className="assistant-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" ref={logRef}>
          {messages.map((message) => (
            <div className={`assistant-message ${message.role}`} key={message.id}>
              <span className="assistant-sender">{message.role === 'visitor' ? 'You' : 'Portfolio guide'}</span>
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
            {suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => submit(suggestion)}>{suggestion}</button>)}
          </div>}
        </div>
        <form className="assistant-form" onSubmit={submitForm}>
          <label className="visually-hidden" htmlFor="portfolio-question">Ask a question</label>
          <input id="portfolio-question" ref={inputRef} type="text" value={draft} onChange={(event) => setDraft(event.currentTarget.value)} placeholder="Ask about the portfolio…" maxLength={500} autoComplete="off"/>
          <button type="submit" disabled={!draft.trim()} aria-label="Send question"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 18-8-4 18-6-5-4 3 1-6z"/><path d="m8 13 9-6-6 9"/></svg></button>
        </form>
        <p className="assistant-disclaimer">Answers use public portfolio information. Chat stays in this browser tab; please don't share sensitive details.</p>
      </section>}
      <button ref={launcherRef} type="button" className="assistant-launcher" aria-expanded={open} aria-controls="portfolio-chat-panel" aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'} onClick={() => open ? close() : setOpen(true)}>
        <span className="assistant-launcher-icon"><ChatIcon /></span>
        <span className="assistant-launcher-text"><strong>{open ? 'Close assistant' : 'Ask about Guta'}</strong><small>{open ? 'Back to portfolio' : 'Welcome! How can I help?'}</small></span>
      </button>
    </div>
  );
};

export default PortfolioAssistant;
