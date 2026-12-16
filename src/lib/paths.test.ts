import { describe, expect, it } from 'vitest';
import {
  appPath,
  canonicalizePathname,
  normalizeSlug,
  privacyPath,
  termsPath,
} from './paths';

describe('paths', () => {
  it('builds app, privacy and terms paths', () => {
    expect(appPath('mata-barata')).toBe('/mata-barata');
    expect(privacyPath('mata-barata')).toBe('/mata-barata/politica-de-privacidade');
    expect(termsPath('melodia-do-sorriso')).toBe('/melodia-do-sorriso/termos-de-uso');
  });

  it('normalizes slugs', () => {
    expect(normalizeSlug(' Mata-Barata ')).toBe('mata-barata');
    expect(normalizeSlug(undefined)).toBe('');
    expect(normalizeSlug(null)).toBe('');
  });

  it('canonicalizes pathnames', () => {
    expect(canonicalizePathname('/')).toBe('/');
    expect(canonicalizePathname('/mata-barata/')).toBe('/mata-barata');
    expect(canonicalizePathname('/Mata-Barata')).toBe('/mata-barata');
    expect(canonicalizePathname('//mata-barata//')).toBe('/mata-barata');
    expect(canonicalizePathname('/Mata-Barata/Politica-De-Privacidade/')).toBe(
      '/mata-barata/politica-de-privacidade',
    );
    expect(canonicalizePathname('')).toBe('/');
    expect(canonicalizePathname('mata-barata')).toBe('/mata-barata');
  });

  it('preserves search and hash while canonicalizing', () => {
    expect(canonicalizePathname('/Mata-Barata/?a=1#Contato')).toBe(
      '/mata-barata?a=1#Contato',
    );
    expect(canonicalizePathname('/mata-barata#Resumo')).toBe('/mata-barata#Resumo');
  });
});
