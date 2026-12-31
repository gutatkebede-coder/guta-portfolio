import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { projects } from '../data/projects';
import { slug } from '../utils/slug';

const metadata: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Guta Teshome Kebede | Mathematics, Research & Education',
    description: 'Official portfolio of Guta Teshome Kebede (Urji), an Ethiopian mathematics enthusiast and independent STEM researcher, featuring Olympiad achievements, research, and educational outreach.',
  },
  '/about': {
    title: 'About | Guta Teshome Kebede',
    description: 'Learn about Guta Teshome Kebede’s background, education, and interest in mathematics, AI, and useful engineering.',
  },
  '/brief': {
    title: 'Academic Brief | Guta Teshome Kebede',
    description: 'A concise, printable overview of Guta’s academic record, mathematics leadership, honors and research interests.',
  },
  '/projects': {
    title: 'Projects | Guta Teshome Kebede',
    description: 'Explore Guta Teshome Kebede’s mathematics initiatives, educational outreach, and independent STEM research.',
  },
  '/honors': {
    title: 'Honors | Guta Teshome Kebede',
    description: 'Academic distinctions and mathematics competition achievements.',
  },
  '/skills': {
    title: 'Skills | Guta Teshome Kebede',
    description: 'A grounded overview of Guta Teshome Kebede’s technical training and academic experience.',
  },
  '/research': {
    title: 'Research | Guta Teshome Kebede',
    description: 'Research interests in mathematics, artificial intelligence, responsible technology, and scientific problem-solving.',
  },
  '/journey': {
    title: 'Journey | Guta Teshome Kebede',
    description: 'A timeline of Guta Teshome Kebede’s education, academic milestones, and community leadership.',
  },
  '/contact': {
    title: 'Contact | Guta Teshome Kebede',
    description: 'Connect with Guta Teshome Kebede about AI engineering, mathematics, research, and responsible technology.',
  },
};

const PageMeta: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const project = projects.find(p => pathname === '/projects/' + slug(p.title));
    const page = metadata[pathname] ?? (project ? {title: project.title + ' | Guta Teshome Kebede', description: project.description} : undefined);
    document.title = page?.title ?? 'Page not found | GTKA Intelligence';

    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = page?.description ?? 'The requested page could not be found.';

    const setMeta = (attribute: 'name' | 'property', key: string, value: string) => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    setMeta('name', 'robots', page ? 'index, follow, max-image-preview:large' : 'noindex, follow');
    setMeta('property', 'og:title', document.title);
    setMeta('property', 'og:description', description.content);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (page) {
      const href = new URL(pathname, 'https://gutateshome.vercel.app').href;
      const link = canonical ?? document.createElement('link');
      link.rel = 'canonical';
      link.href = href;
      if (!canonical) document.head.appendChild(link);
      setMeta('property', 'og:url', href);
    } else {
      canonical?.remove();
    }
  }, [pathname]);

  return null;
};

export default PageMeta;
