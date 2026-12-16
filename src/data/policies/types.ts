export type PolicyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'link'; label: string; to: string };

export interface PolicySection {
  id: string;
  heading: string;
  blocks: PolicyBlock[];
}

export interface PolicyDocument {
  id: 'politica-de-privacidade' | 'termos-de-uso';
  titulo: string;
  versao?: string;
  data: string;
  idioma: string;
  sections: PolicySection[];
}
