export type ContactPlatform = 'github' | 'linkedin' | 'telegram' | 'gmail' | 'instagram' | 'substack';

export const socialLinks = {
  githubUsername: 'gutatkebede-coder',
  githubProfileUrl: 'https://github.com/gutatkebede-coder',
  email: 'guta.t.kebede@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/guta-teshome-b418733a4',
};

export const contactLinks: { platform: ContactPlatform; label: string; handle: string; url: string; description: string }[] = [
  { platform: 'gmail', label: 'Gmail', handle: socialLinks.email, url: `mailto:${socialLinks.email}`, description: 'Research inquiries & correspondence' },
  { platform: 'linkedin', label: 'LinkedIn', handle: 'Guta Teshome', url: socialLinks.linkedIn, description: 'Professional connections' },
  { platform: 'github', label: 'GitHub', handle: '@gutatkebede-coder', url: socialLinks.githubProfileUrl, description: 'Code & open-source projects' },
  { platform: 'substack', label: 'Substack', handle: '@gutateshome', url: 'https://substack.com/@gutateshome', description: 'Writing & ideas' },
  { platform: 'telegram', label: 'Telegram', handle: '@GUTA_TK580', url: 'https://t.me/GUTA_TK580', description: 'Direct conversations' },
  { platform: 'instagram', label: 'Instagram', handle: '@guta53806', url: 'https://www.instagram.com/guta53806/', description: 'Updates & life beyond academics' },
];
