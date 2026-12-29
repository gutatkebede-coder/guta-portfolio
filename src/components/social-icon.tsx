import React from 'react';
import { ContactPlatform } from '../data/social-links';

export const SocialIcon: React.FC<{ platform: ContactPlatform }> = ({ platform }) => {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {platform === 'github' && <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.56 9.56 0 0 1 12 6.83c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>}
      {platform === 'linkedin' && <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7m0-10h.01M12 17v-7m0 3c0-4 5-4 5 0v4"/></>}
      {platform === 'gmail' && <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>}
      {platform === 'telegram' && <><path d="m3 11 18-8-4 18-6-5-4 3 1-6z"/><path d="m8 13 9-6-6 9"/></>}
      {platform === 'instagram' && <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01" strokeWidth="2.6"/></>}
      {platform === 'substack' && <><path d="M4 4h16M4 8h16M4 12h16v9l-8-5-8 5z"/></>}
    </svg>
  );
};
