// The Desk · GARBLE GUARD (14 Dec, Kayyor: "this is super key"). One garbled line ("Using: UK · Summer Analyst – M&A
// Advisory Jun 2025 – Jul 2025") makes the whole product look like a cheap AI wrapper. Every student-facing string we
// BUILD from a CV goes through here. garbled() lists what's wrong; safe() returns the text, or a plain fallback if
// anything is wrong, so a student never sees broken text. The output sweep runs every generator over 400+ CVs and
// fails the build on any hit.
import { stripPlace } from './why-firm-answer.mjs';

const COUNTRY = '(UK|U\\.K\\.|United Kingdom|England|Scotland|Wales|USA|US|United States|Germany|France|Spain|Italy|Netherlands|Switzerland|Hong Kong|Singapore|India|China|Canada|Australia|Ireland)';
const CHECKS = [
  ['place', new RegExp('(^|[\\s·(])[A-Z][a-z]+,\\s*(?:[A-Z]{2},\\s*)?' + COUNTRY + '\\b')],            // "Portsmouth, UK"
  ['place_alone', new RegExp('(^|:\\s*|·\\s*)' + COUNTRY + '\\s*(·|$)')],                                // "Using: UK ·"
  ['dates', /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+\d{4}\s*[–—-]\s*(\w+\s+)?(\d{4}|present|now)\b/i],
  ['year_range', /\b(19|20)\d\d\s*[–—-]\s*((19|20)\d\d|present|now)\b/i],
  ['repeat', /\b([A-Z][a-z]{3,})\b[^.]{0,3}\b\1\b/],                                                   // "Durham University Durham"
  ['junk', /\b(undefined|null|NaN|\[object Object\]|lorem)\b|\{\{|\}\}|\$\{/],
  ['punct', /\s[,.;:]|,,|\.\.(?!\.)|\(\s*\)|\s·\s*$|^\s*[·–—-]|\s{2,}/],
  ['bullet', /(^|\s)[•▪●◦](\s|$)/],
  ['no_article', /\bI (was|am) (Analyst|Intern|Associate|Treasurer|President|Founder|Secretary|Captain|Member|Vice \w+|Head)\b/],
  ['passive_I', /\bI (selected|elected|chosen|appointed|promoted|awarded|invited|shortlisted|nominated|offered|given)\b(?! (to|the|a|an|my|our|it|them|him|her|which|whether))/],
  ['team_as_place', /\bAt (Audit|Tax|Advisory|Markets|Research|Risk|Operations|Technology|Consulting|Assurance)\b,/],
];
export function garbled(text) {
  const t = String(text ?? '');
  if (!t.trim()) return ['empty'];
  return CHECKS.filter(([, rx]) => rx.test(t)).map(([k]) => k);
}
export function safe(text, fallback = '') { return garbled(text).length ? fallback : text; }

// One way to show a role from a CV, everywhere: "BC&A · Summer Analyst". Never a place, never dates.
const DATES_RX = /\s*\(?\b((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+)?\d{4}\s*[–—-]\s*((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\w*\.?\s+)?(\d{4}|present|now)\b\)?/gi;
export function cleanName(s = '') { return stripPlace(String(s).replace(DATES_RX, '').replace(/\s{2,}/g, ' ').replace(/[\s,·–—-]+$/, '').trim()); }
const ONLY_PLACE = new RegExp('^(?:[A-Z][a-z]+(?:[ -][A-Z][a-z]+)?,\\s*)?(?:[A-Z]{2},\\s*)?' + COUNTRY + '$|^[A-Z][a-z]+,\\s*[A-Z][a-z]+$');
export function displayRole({ org = '', title = '' } = {}) {
  let employer = cleanName(org), role = cleanName(title);
  if (ONLY_PLACE.test(employer)) employer = '';   // "UK" or "Durham, UK" is a place, never an employer
  if (ONLY_PLACE.test(role)) role = '';
  const label = employer && role ? `${employer} · ${role}` : employer || role || 'your most recent role';
  return { employer, title: role, label: safe(label, employer || 'your most recent role') };
}
