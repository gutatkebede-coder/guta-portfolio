import React from 'react';
import { Link } from 'react-router-dom';
import { honors, profile } from '../data/profile';
import { slug } from '../utils/slug';

const Honors: React.FC = () => (
  <main id="main-content" className="page">
    <section className="page-intro">
      <p className="eyebrow">Academic distinctions</p>
      <h1>Honors &amp; awards.</h1>
      <p className="lead">Mathematics competition achievements, academic performance, and research recognition.</p>
    </section>
    <div className="impact-strip record-strip">
      {profile.academicRecord.map((item) => <div className="impact-item" key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}
    </div>
    <section className="stacked-section">
      <div className="section-header"><p className="eyebrow">SELECTED RECOGNITION</p><h2>National, continental, and regional achievements.</h2></div>
      <div className="honor-list">
        {honors.map((item) => <article id={slug(item.title)} className="honor-row" key={item.title}><span className="honor-year">{item.year || item.level}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="honor-level">{item.level}</span></article>)}
      </div>
    </section>
    <section className="stacked-section"><Link to="/projects" className="cta-button">Explore my work <span aria-hidden="true">↗</span></Link></section>
  </main>
);
export default Honors;
