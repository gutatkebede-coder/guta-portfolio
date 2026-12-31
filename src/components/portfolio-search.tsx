import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projects } from '../data/projects';
import { honors } from '../data/profile';
import { researchInterests } from '../data/research';
import { slug } from '../utils/slug';

type SearchEntry = { title: string; label: string; detail: string; path: string };
const pages: SearchEntry[] = [
  {title:'Academic brief',label:'Page',detail:'Quick overview · printable academic profile',path:'/brief'},
  {title:'About',label:'Page',detail:'Biography, school, academic record, mathematics',path:'/about'},
  {title:'Projects',label:'Page',detail:'Educational initiatives and independent work',path:'/projects'},
  {title:'Honors',label:'Page',detail:'Awards, class rank and national exam',path:'/honors'},
  {title:'Research',label:'Page',detail:'Scientific interests, questions and investigations',path:'/research'},
  {title:'Skills',label:'Page',detail:'Technical skills and learning',path:'/skills'},
  {title:'Journey',label:'Page',detail:'Timeline and community leadership',path:'/journey'},
  {title:'Contact',label:'Page',detail:'Email, GitHub, LinkedIn and social profiles',path:'/contact'},
  ...projects.map(p=>({title:p.title,label:'Project',detail:p.description+' '+p.contribution,path:'/projects/'+slug(p.title)})),
  ...honors.map(p=>({title:p.title,label:'Honor',detail:p.detail+' '+p.level+' '+p.year,path:'/honors#'+slug(p.title)})),
  ...researchInterests.map(p=>({title:p.title,label:'Research',detail:p.description,path:'/research#'+slug(p.title)}))
];
const PortfolioSearch: React.FC = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const [query,setQuery] = useState('');
  const [selected,setSelected] = useState(0);
  const [open,setOpen] = useState(false);
  const navigate = useNavigate();
  const results = useMemo(()=>{
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if(!terms.length) return pages.slice(0,8);
    return pages.filter(item=>terms.every(word=>[item.title,item.label,item.detail].join(' ').toLowerCase().includes(word)))
      .sort((a,b)=>Number(b.title.toLowerCase().includes(query.toLowerCase()))-Number(a.title.toLowerCase().includes(query.toLowerCase())));
  },[query]);
  const show = () => {
    if(dialog.current?.open) return;
    setQuery(''); setSelected(0); setOpen(true); dialog.current?.showModal(); input.current?.focus();
  };
  useEffect(()=>{
    const handler=(e:KeyboardEvent)=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();show();}
    };
    window.addEventListener('keydown',handler);
    return ()=>window.removeEventListener('keydown',handler);
  },[]);
  const choose=(item:SearchEntry)=>{
    dialog.current?.close();
    navigate(item.path);
  };
  const onSearchKey=(e:React.KeyboardEvent)=>{
    if(e.key==='Escape'){e.preventDefault();dialog.current?.close();}
    else if(e.key==='ArrowDown' || e.key==='ArrowUp'){
      e.preventDefault();
      setSelected(prev=>results.length ? (prev+(e.key==='ArrowDown'?1:-1)+results.length)%results.length : 0);
    } else if(e.key==='Enter' && results[selected]) {
      e.preventDefault();choose(results[selected]);
    }
  };
  useEffect(()=>{
    if(open) document.getElementById('portfolio-result-'+selected)?.scrollIntoView({block:'nearest'});
  },[selected,open]);
  return <>
    <button ref={launcher} type="button" className="portfolio-search-trigger" aria-label="Search portfolio (Ctrl or Command K)" title="Search portfolio (Ctrl or Command K)" onClick={show}>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4" strokeLinecap="round"/></svg>
      <span>Search</span>
    </button>
    <dialog ref={dialog} className="portfolio-search-dialog" aria-labelledby="portfolio-search-heading" onClose={()=>{setOpen(false);launcher.current?.focus();}} onClick={e=>{if(e.target===dialog.current) dialog.current?.close();}}>
      <div className="portfolio-search-inner">
        <header><div><p className="eyebrow">Find your way</p><h2 id="portfolio-search-heading">Search the portfolio</h2></div><button type="button" className="search-close" onClick={()=>dialog.current?.close()} aria-label="Close search">×</button></header>
        <input ref={input} aria-label="Search pages, projects, honors and research" type="search" placeholder="Try “Olympiad” or “research”" value={query} onChange={e=>{setQuery(e.target.value);setSelected(0);}} onKeyDown={onSearchKey}/>
        <p className="search-count" role="status">{query.trim() ? results.length+' matching results' : 'Quick links'}</p>
        <ul className="search-results">
          {results.map((item,i)=><li key={item.path} id={'portfolio-result-'+i}><button type="button" className={i===selected?'is-current':''} onClick={()=>choose(item)} onMouseEnter={()=>setSelected(i)}><span><strong>{item.title}</strong><small>{item.detail}</small></span><span className="search-kind">{item.label} ↗</span></button></li>)}
          {!results.length && <li className="search-empty">No matches. Try another name or topic.</li>}
        </ul>
        <footer className="search-shortcuts"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Open</span><span><kbd>Esc</kbd> Close</span></footer>
      </div>
    </dialog>
  </>;
};
export default PortfolioSearch;
