import React from 'react';
import { Link } from 'react-router-dom';
import { profile, honors } from '../data/profile';
import { projects } from '../data/projects';
import { researchInterests } from '../data/research';

const Hero: React.FC = () => {
  const featuredProjects = projects.filter((project) => project.featured);
  return (
    <main id="main-content" className="page home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker"><span className="kicker-dot" /> MATHEMATICS · RESEARCH · EDUCATION</p>
          <h1>{profile.name}<span className="hero-period">.</span></h1>
          <p className="hero-subtitle">Mathematical curiosity.<br/>Educational impact.</p>
          <p className="lead">{profile.introduction}</p>
          <p className="hero-location">Based in Ethiopia <span aria-hidden="true">/</span> {profile.academicStage}</p>
          <div className="button-row">
            <Link to="/projects" className="cta-button">Explore my work <span aria-hidden="true">↗</span></Link>
            <Link to="/about" className="secondary-button">About me</Link>
            <Link to="/contact" className="secondary-button">Get in touch</Link>
          </div>
        </div>
        <div className="hero-profile">
          <figure className="hero-profile-photo">
            <img src="/profile-photo.png" alt={`Portrait of ${profile.name}`} width="785" height="665" loading="eager" />
            <figcaption><strong>Guta Teshome Kebede</strong><span>Mathematics &amp; research · Ethiopia</span></figcaption>
          </figure>
          <span className="photo-caption">01 / PERSONAL PORTFOLIO</span>
        </div>
      </section>
      <section className="impact-strip" aria-label="Academic and community highlights">
        <div className="impact-item"><strong>100<span>/100</span></strong><span>National mathematics exam</span></div>
        <div className="impact-item"><strong>1<span>/57</span></strong><span>Secondary school class rank</span></div>
        <div className="impact-item"><strong>4,500+</strong><span>Mathematics Olympiad participants</span></div>
        <div className="impact-item"><strong>200</strong><span>Schools reached through Gada-Ethio</span></div>
      </section>

      <section className="stacked-section explore-lab card">
        <div>
          <p className="eyebrow">Interactive mathematics lab</p>
          <h2>Make the mathematics move.</h2>
          <p className="body-copy">Discover how Fourier series approximate waves, matrices transform space, and random samples estimate π. Change the parameters and see the results in real time.</p>
          <Link to="/lab" className="cta-button">Launch Mathematics Lab <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="lab-motif" aria-hidden="true">
          <svg viewBox="0 0 320 190">
            {Array.from({length:9},(_,i)=><path key={'x'+i} className="gridline" d={`M${i*40} 0v190`}/>)}
            {Array.from({length:6},(_,i)=><path key={'y'+i} className="gridline" d={`M0 ${i*38}h320`}/>)}
            <path d="M0 95H320M160 0V190" stroke="currentColor" opacity=".35" fill="none"/>
            <path className="curve accent-curve" d={Array.from({length:321},(_,i)=>(i===0?'M':'L')+i+' '+(95-56*Math.sin(i/25))).join(' ')}/>
            <path className="curve" d={Array.from({length:321},(_,i)=>(i===0?'M':'L')+i+' '+(95-42*(Math.sin(i/25)+Math.sin(3*i/25)/3+Math.sin(5*i/25)/5))).join(' ')}/>
          </svg>
        </div>
      </section>

      <section className="stacked-section feature-section">
        <div className="section-header feature-header">
          <div><p className="eyebrow">01 / SELECTED WORK</p><h2>Ideas in action.</h2></div>
          <Link to="/projects" className="text-link">View all projects <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="card-grid three-up feature-cards">
          {featuredProjects.map((project, idx) => (
            <article className="card feature-card" key={project.title}>
              <div className="feature-number" aria-hidden="true">0{idx + 1}</div>
              <div className="project-topline"><span className="meta-chip">{project.category}</span><span className="status-badge">{project.status}</span></div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <p className="feature-contribution">{project.contribution}</p>
              <Link to="/projects" className="text-link">Explore <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="stacked-section honors-preview">
        <div className="section-header feature-header">
          <div><p className="eyebrow">02 / ACADEMIC DISTINCTIONS</p><h2>Milestones in mathematics.</h2></div>
          <Link to="/honors" className="text-link">See all honors <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="honor-list">
          {honors.slice(0, 3).map((honor) => <article className="honor-row" key={honor.title}><span className="honor-year">{honor.year || honor.level}</span><div><h3>{honor.title}</h3><p>{honor.detail}</p></div><span className="honor-level">{honor.level}</span></article>)}
        </div>
      </section>

      <section className="stacked-section inquiry-section">
        <div className="section-header"><p className="eyebrow">03 / RESEARCH DIRECTION</p><h2>Questions worth pursuing.</h2></div>
        <div className="card-grid two-up">
          {researchInterests.map((topic) => <article className="card info-card inquiry-card" key={topic.title}><h3>{topic.title}</h3><p>{topic.description}</p></article>)}
        </div>
        <Link to="/research" className="text-link">Explore my research interests <span aria-hidden="true">↗</span></Link>
      </section>

      <section className="stacked-section call-to-action-box">
        <p className="eyebrow">04 / LET'S CONNECT</p>
        <h2>Mathematics becomes more powerful when we learn together.</h2>
        <p>{profile.mission}</p>
        <div className="button-row"><Link to="/contact" className="cta-button">Get in touch <span aria-hidden="true">↗</span></Link><Link to="/journey" className="secondary-button">My journey</Link></div>
      </section>
    </main>
  );
};

export default Hero;
