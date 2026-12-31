import React from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../data/profile';
import { contactLinks } from '../data/social-links';
import { SocialIcon } from './social-icon';

const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="page footer-shell">
        <p>
          © {new Date().getFullYear()} {profile.name} · {profile.role}
        </p>
        <nav aria-label="Footer navigation" className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/brief">Academic brief</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/honors">Honors</Link>
          <Link to="/skills">Skills</Link>
          <Link to="/research">Research</Link>
          <Link to="/journey">Journey</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="footer-socials" aria-label="Social profiles">
          {contactLinks.map(({ platform, label, url }) => (
            <a key={platform} href={url} aria-label={label} title={label}
              target={platform === 'gmail' ? undefined : '_blank'}
              rel={platform === 'gmail' ? undefined : 'noopener noreferrer'}>
              <SocialIcon platform={platform} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;