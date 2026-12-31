import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projects } from '../data/projects';
import { projectStories } from '../data/project-stories';
import { slug } from '../utils/slug';
import ProjectArt from './project-art';

const ProjectDetail:React.FC = () => {
  const {projectId}=useParams();
  const project=projects.find(p=>slug(p.title)===projectId);
  const story=projectId?projectStories[projectId]:undefined;
  const [copyState,setCopyState]=useState<'idle'|'copied'|'failed'>('idle');
  useEffect(()=>setCopyState('idle'),[projectId]);
  if(!project||!story) return <main id="main-content" className="page page-centered"><section className="card not-found"><h1>Project not found.</h1><Link to="/projects" className="cta-button">Return to projects</Link></section></main>;
  const other=projects.filter(p=>p.title!==project.title).slice(0,2);
  const copyLink=async()=>{
    try {await navigator.clipboard.writeText(window.location.href.split('#')[0]);setCopyState('copied');}
    catch{setCopyState('failed');}
  };
  return <main id="main-content" className="page case-page">
    <div className="case-breadcrumb"><Link to="/projects" className="text-link">← Selected work</Link><button type="button" className="secondary-button" onClick={copyLink}>{copyState==='copied'?'Link copied ✓':'Copy project link'}</button><span className="case-copy-status" role="status">{copyState==='failed'?'Copy the address from your browser.':copyState==='copied'?'Copied to clipboard.':''}</span></div>
    <section className="case-hero">
      <div className="case-intro"><p className="eyebrow">Project / {story.theme}</p><h1>{project.title}<span className="hero-period">.</span></h1><p className="lead">{project.description}</p><div className="project-topline"><span className="meta-chip">{project.category}</span><span className="status-badge">{project.status}</span></div></div>
      <ProjectArt kind={story.kind}/>
    </section>
    {story.metrics && <section className="case-metrics" aria-label="Project reach">{story.metrics.map(m=><div key={m.label}><strong>{m.value}</strong><span>{m.label}</span></div>)}</section>}
    <section className="case-content">
      <div>
        <div className="case-question"><p className="eyebrow">01 / Guiding question</p><h2>{story.question}</h2><p>{project.contribution}</p></div>
        <div className="case-method"><p className="eyebrow">02 / Approach</p><h2>From idea to action.</h2><div className="case-steps">{story.steps.map((s,i)=><article key={s.title}><span className="case-step-number">0{i+1}</span><div><h3>{s.title}</h3><p>{s.description}</p></div></article>)}</div></div>
      </div>
      <aside className="case-aside">
        <div className="card case-summary"><p className="eyebrow">03 / Outcome</p><h2>Work to date.</h2><p>{story.outcome}</p><p className="eyebrow case-scope-label">Scope &amp; context</p><p>{story.scope}</p><div className="tag-list">{project.technologies.map(t=><span className="tag" key={t}>{t}</span>)}</div>{project.repositoryUrl&&<a className="text-link" href={project.repositoryUrl} target="_blank" rel="noreferrer">View repository ↗</a>}{project.liveDemoUrl&&<a className="text-link" href={project.liveDemoUrl} target="_blank" rel="noreferrer">View demo ↗</a>}</div>
        <div className="card case-summary"><p className="eyebrow">Continue the conversation</p><h3>Questions about the work?</h3><p>For details, materials, or research conversations, get in touch.</p><Link className="text-link" to="/contact">Contact Guta ↗</Link></div>
      </aside>
    </section>
    <section className="stacked-section case-related"><div className="section-header feature-header"><div><p className="eyebrow">Discover more</p><h2>Other projects.</h2></div><Link to="/projects" className="text-link">All work ↗</Link></div><div className="card-grid two-up">{other.map(p=><Link to={'/projects/'+slug(p.title)} key={p.title} className="card related-work"><span className="eyebrow">{p.category}</span><h3>{p.title}</h3><p>{p.description}</p><span className="text-link">Explore project ↗</span></Link>)}</div></section>
  </main>;
};
export default ProjectDetail;
