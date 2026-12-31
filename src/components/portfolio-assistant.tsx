import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AssistantAnswer, answerPortfolioQuestion, makeQuestionEmail } from '../data/assistant-knowledge';
import { isPortfolioQuestion, urjiIdentityAnswer } from '../../server/urji-public-context.mjs';
import '../styles/portfolio-assistant.css';

type ChatMessage = { id: number; role: 'visitor' | 'assistant'; text: string; answer?: AssistantAnswer; question?: string; kind?: 'ai' | 'web' | 'portfolio' | 'local' | 'reference' };
const initialMessage: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hello! I’m Urji, the AI assistant created under the direction of Guta Teshome Kebede, my creator and owner. Explore his work or ask me anything. I’m powered by GPT-OSS 120B through Groq, and I can remember recent turns and search the web when sources are needed.',
};
const suggestions = [
  'Who created you?',
  'Tell me about Guta',
  'What are his honors?',
  'Explain the Doppler effect',
  'Who was Emmy Noether?',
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
  const [expanded,setExpanded] = useState(false);
  const [nameOpen,setNameOpen] = useState(false);
  const [nameInput,setNameInput] = useState('');
  const [visitorName,setVisitorName] = useState('');
  const [owner,setOwner] = useState({enabled:false,authenticated:false});
  const [ownerNotice,setOwnerNotice] = useState('');
  const [copied,setCopied] = useState<number|null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const id = useRef(1);

  useEffect(()=>{
    const url=new URL(window.location.href);const result=url.searchParams.get('urji');
    if(result){setOpen(true);setOwnerNotice(result==='signed-in'?'Owner sign-in completed.':result==='not-owner'?'That GitHub account is not the portfolio owner.':'Owner sign-in could not be completed. Try again.');url.searchParams.delete('urji');window.history.replaceState({},'',url.pathname+url.search+url.hash);}
  },[]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
    if (!open) return;
    let active = true;
    fetch('/api/urji-web', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active) setWebStatus(data?.enabled === true ? 'ready' : 'unavailable'); })
      .catch(() => { if (active) setWebStatus('unavailable'); });
    fetch('/api/urji-owner',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active&&data)setOwner({enabled:data.enabled===true,authenticated:data.authenticated===true});}).catch(()=>{});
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

  const validName=(value:string)=>/^[\p{L}\p{M}][\p{L}\p{M}'’ .-]{0,39}$/u.test(value.trim())?value.trim():'';
  const saveName=(event:FormEvent)=>{event.preventDefault();const n=validName(nameInput);if(!n)return;setVisitorName(n);setNameInput('');setNameOpen(false);};
  const logout=async()=>{try{const r=await fetch('/api/urji-owner?action=logout',{method:'POST'});if(r.ok)setOwner(old=>({...old,authenticated:false}));}catch{setOwnerNotice('Could not sign out. Try again.');}};
  const copyAnswer=async (message:ChatMessage)=>{try{await navigator.clipboard.writeText(message.text);setCopied(message.id);}catch{setCopied(null);}};
  const stop=()=>{requestRef.current?.abort();requestRef.current=null;setBusy(false);};
  const submit = async (question: string) => {
    const value = question.trim().slice(0, 1200);
    if (!value || busy) return;
    const visitorId = id.current++;
    const answerId = id.current++;
    setDraft('');
    inputRef.current?.focus();
    setMessages((previous) => [...previous, { id: visitorId, role: 'visitor', text: value }]);
    const localReply=(text:string)=>setMessages(previous=>[...previous,{id:answerId,role:'assistant',kind:'local',text}]);
    const supplied=value.match(/^(?:my name is|call me|i am called)\s+(.+?)[.!]?$/i);
    if(supplied&&validName(supplied[1])){const name=validName(supplied[1]);setVisitorName(name);localReply('Nice to meet you, '+name+'! I’ll use that name during this chat. It is a self-provided name, not verified identity.');return;}
    if(/^(?:who am i|do you know me|do you recognize me|what(?:’s|'s| is) my name|do you remember my name)[?.!\s]*$/i.test(value)){localReply(owner.authenticated?'You are Guta Teshome Kebede, my verified owner and creator. Your GitHub identity has been authenticated.':visitorName?'You told me your name is '+visitorName+'. I remember it during this chat, but I cannot independently verify your identity.':'I don’t know your identity. You can introduce yourself with a name, or use the verified owner sign-in when it is configured.');return;}
    const identity=urjiIdentityAnswer(value);
    if(identity){localReply(identity);return;}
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
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: value, mode: 'smart', history: messages.flatMap((m,i) => m.role === 'visitor' && messages[i+1]?.role === 'assistant' && messages[i+1]?.kind !== 'local' ? [{role:'user',content:m.text.slice(0,1200)},{role:'assistant',content:messages[i+1].text.slice(0,1800)}] : []).slice(-6) }),
        signal: controller.signal,
      });
      const payload = await response.json();
      if (requestRef.current !== controller) return;
      const text = response.ok && typeof payload.text === 'string' ? payload.text :
        typeof payload.error === 'string' ? payload.error : 'AI answers are temporarily unavailable.';
      if (!response.ok) {
        if(response.status===429||response.status===503) localFallback(text);
        else localReply(text);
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
    setVisitorName('');setNameInput('');setNameOpen(false);setCopied(null);
    inputRef.current?.focus();
  };

  return (
    <div className="portfolio-assistant">
      {open && <section className={'assistant-panel'+(expanded?' is-expanded':'')} id="portfolio-chat-panel" role="dialog" aria-label="Urji, automated portfolio assistant" aria-modal="false">
        <header className="assistant-header">
          <span className="assistant-avatar"><ChatIcon /></span>
          <div><h2>Urji <span className="assistant-version">AI</span></h2><p>Created and owned by Guta Teshome Kebede</p></div>
          <button className="assistant-icon-button" type="button" aria-label={expanded?'Minimize chat':'Expand chat'} title={expanded?'Minimize chat':'Expand chat'} onClick={()=>setExpanded(v=>!v)}>{expanded?'↙':'↗'}</button>
          <button className="assistant-icon-button" type="button" aria-label="Reset conversation" title="Reset conversation" onClick={clearConversation}>↺</button>
          <button className="assistant-icon-button" type="button" aria-label="Close chat" title="Close chat" onClick={() => close()}>×</button>
        </header>
        <div className="assistant-mode-note" role="status">{webStatus === 'ready' ? 'Smart AI · Remembers recent messages · Web search'  : webStatus === 'checking' ? 'Connecting to AI…' : 'AI offline · Public portfolio guide remains available'}</div>
        <div className="assistant-personalize"><span>{owner.authenticated?'✓ Guta · Verified creator':visitorName?'Hello, '+visitorName+' · guest':'Guest conversation'}</span><div>{!owner.authenticated&&<button type="button" onClick={()=>{setNameOpen(v=>!v);setNameInput(visitorName);}} aria-expanded={nameOpen}>{visitorName?'Edit name':'Introduce yourself'}</button>}{owner.authenticated?<button type="button" onClick={()=>void logout()}>Sign out</button>:owner.enabled?<a href="https://gutateshome.vercel.app/api/urji-owner?action=start">Owner sign-in ↗</a>:null}</div></div>
        {ownerNotice&&<p className="assistant-mode-note" role="status">{ownerNotice}</p>}
        {nameOpen&&<form className="assistant-name-form" onSubmit={saveName}><label htmlFor="visitor-name">Display name (optional)</label><div><input id="visitor-name" maxLength={40} placeholder="What should I call you?" value={nameInput} onChange={e=>setNameInput(e.target.value)}/><button type="submit" disabled={!validName(nameInput)}>Save</button></div><small>Only remembered while this page is open. Not used as identity verification.</small></form>}
        <div className="assistant-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" ref={logRef}>
          {messages.map((message) => (
            <div className={`assistant-message ${message.role}`} key={message.id}>
              <span className="assistant-sender">{message.role === 'visitor' ? 'You' : message.kind === 'reference' ? 'Urji · Source-backed answer' : message.kind === 'web' ? 'Urji · Web answer' : message.kind === 'portfolio' ? 'Urji · Portfolio AI' : message.kind === 'local' ? 'Urji · Local guide' : 'Urji · AI assistant'}</span>
              <p>{message.text}</p>
              {message.role==='assistant'&&message.id!==0&&<button type="button" className="assistant-copy" onClick={()=>void copyAnswer(message)}>{copied===message.id?'Copied ✓':'Copy'}</button>}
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
          {busy && <p className="assistant-pending" role="status">Urji is thinking… <button type="button" className="assistant-stop" onClick={stop}>Stop</button></p>}
        </div>
        <form className="assistant-form" onSubmit={submitForm}>
          <label className="visually-hidden" htmlFor="portfolio-question">Ask a question</label>
          <textarea id="portfolio-question" ref={inputRef} rows={2} value={draft} onChange={(event) => setDraft(event.currentTarget.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void submit(draft);}}} placeholder="Ask Urji anything…" maxLength={1200} disabled={busy} autoComplete="off"/>
          <button type="submit" disabled={!draft.trim() || busy} aria-label="Send question"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 18-8-4 18-6-5-4 3 1-6z"/><path d="m8 13 9-6-6 9"/></svg></button>
        </form>
        <p className="assistant-disclaimer">GPT-OSS 120B by OpenAI, served through Groq. Recent chat messages are sent to Groq AI and, when needed, web search. Urji does not store transcripts on its server. Never enter sensitive details; verify important answers.</p>
      </section>}
      <button ref={launcherRef} type="button" className="assistant-launcher" aria-expanded={open} aria-controls="portfolio-chat-panel" aria-label={open ? 'Close Urji assistant' : 'Open Urji assistant'} onClick={() => open ? close() : setOpen(true)}>
        <span className="assistant-launcher-icon"><ChatIcon /></span>
        <span className="assistant-launcher-text"><strong>{open ? 'Close assistant' : 'Ask Urji'}</strong><small>{open ? 'Back to portfolio' : 'Welcome! How can I help?'}</small></span>
      </button>
    </div>
  );
};

export default PortfolioAssistant;
