import {cleanUniName} from './cv-fault-framework.mjs';
// Course display uses the framework's single date cleaner; no university extraction here.
const DEGREE = '(?:BSc|BA|BEng|MEng|MSci|MMath|MPhys|MChem|MA|MSc|LLB|LLM|MRes|MPhil|BBA|PhD)';
const tidy = value => String(value || '').replace(/\s+/g, ' ').trim();
function withoutDates(value) {
  return cleanUniName(tidy(value)) || '';
}
export function cleanCourseLabel(value) {
  return withoutDates(tidy(value).split(/[|·;\n]/)[0].replace(/\b(?:predicted|expected|achieved|awarded|classification)\b[\s\S]*$/i, ''));
}
export function degreeSubjectLabel(education) {
  const match = String(education || '').match(new RegExp('\\b'+DEGREE+'\\b\\s*(?:\\(Hons\\)\\s*)?([^\\n]+)', 'i'));
  if (!match) return null;
  return cleanCourseLabel(match[1].replace(/\bUniversity\b[\s\S]*$/i, '')) || null;
}
