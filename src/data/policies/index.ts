import type { App, AppSlug } from '../apps';
import { correPudimContact, privacyPolicyCorrePudim } from './corre-pudim';
import { privacyPolicyMataBarata } from './mata-barata';
import { privacyPolicyMelodiaDoSorriso } from './melodia-do-sorriso';
import { privacyPolicySuperWorms } from './super-worms';
import { privacyPolicyParaDeMeLigar } from './para-de-me-ligar';
import { createTermsDocument } from './terms';
import type { PolicyDocument } from './types';

export type { PolicyBlock, PolicyDocument, PolicySection } from './types';

export const privacyPolicies: Record<AppSlug, PolicyDocument> = {
  'corre-pudim': privacyPolicyCorrePudim,
  'mata-barata': privacyPolicyMataBarata,
  'melodia-do-sorriso': privacyPolicyMelodiaDoSorriso,
  'super-worms': privacyPolicySuperWorms,
  'para-de-me-ligar': privacyPolicyParaDeMeLigar,
};

export function getPolicy(app: App, id: PolicyDocument['id']): PolicyDocument {
  if (id === 'politica-de-privacidade') {
    return privacyPolicies[app.slug];
  }
  return createTermsDocument(app, app.slug === 'corre-pudim' ? correPudimContact : undefined);
}
