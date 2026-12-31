export const publicPortfolioContext: string;
export function isPortfolioQuestion(question: string): boolean;
export function portfolioLinks(question: string): {label: string; href: string}[];

export function renderPortfolioSelection(raw: string): {text:string;sources:{label:string;href:string}[];kind:string;needsHandoff:boolean};

export function isNameLanguageQuestion(question: string): boolean;

export const urjiIdentity: string;
export function urjiIdentityAnswer(question: string): string | null;
