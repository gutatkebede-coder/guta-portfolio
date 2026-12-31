import React from 'react';
import { Link } from 'react-router-dom';
import { profile, honors } from '../data/profile';
import { projects } from '../data/projects';
import { researchInterests } from '../data/research';
import { socialLinks } from '../data/social-links';
import { slug } from '../utils/slug';

const AcademicBrief: React.FC = () => (
  <main id="main-content" className="page academic-brief">
    <div className="brief-toolbar">
      <Link to="/" className="text-link">← Portfolio home</Link>
      <button type="button" className="secondary-button" onClick={() => window.print()}>
        Print / save as PDF <span aria-hidden="true">↗</span>
      </button>
    </div>
    <article className="brief-document">
      <header className="brief-masthead">
        <div>
          <p className="eyebrow">Academic profile · Ethiopia</p>
          <h1>{profile.name}</h1>
          <p className="brief-role">{profile.role}</p>
          <p className="brief-affiliation">{profile.institution} · Graduate, 2025</p>
        </div>
        <img src="/profile-photo.png" alt="" width="94" height="94" />
      </header>
      <p className="brief-intro">{profile.introduction}</p>
      <dl className="brief-metrics" aria-label="Academic record">
        {profile.academicRecord.map(({label,value}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="brief-columns">
        <section className="brief-section">
          <h2><span>01</span> Selected work</h2>
          {projects.filter(p => p.featured).map(project => (
            <article className="brief-entry" key={project.title}>
              <div className="brief-entry-label"><span>{project.category}</span><span>{project.status}</span></div>
              <h3><Link to={'/projects/' + slug(project.title)}>{project.title}</Link></h3>
              <p>{project.description}</p>
              <p className="brief-contribution">{project.contribution}</p>
            </article>
          ))}
        </section>
        <div>
          <section className="brief-section">
            <h2><span>02</span> Distinctions</h2>
            {honors.map(item => <article className="brief-honor" key={item.title}><h3><Link to={'/honors#' + slug(item.title)}>{item.title}</Link></h3><p>{item.detail} {item.year && <span className="brief-year">· {item.year}</span>}</p></article>)}
          </section>
          <section className="brief-section brief-interests">
            <h2><span>03</span> Research interests</h2>
            <ul>{researchInterests.map(item => <li key={item.title}><Link to={'/research#' + slug(item.title)}>{item.title}</Link></li>)}</ul>
          </section>
        </div>
      </div>
      <footer className="brief-contact">
        <div><strong>Connect</strong><a href={'mailto:' + socialLinks.email}>{socialLinks.email}</a></div>
        <div><strong>Explore more</strong><a href="https://gutateshome.vercel.app/">gutateshome.vercel.app</a></div>
        <div><strong>Professional profiles</strong><a href={socialLinks.githubProfileUrl}>GitHub</a> · <a href={socialLinks.linkedIn}>LinkedIn</a></div>
      </footer>
    </article>
    <p className="brief-note">A concise overview of the public portfolio. Research entries distinguish work in progress from completed projects.</p>
  </main>
);
export default AcademicBrief;
