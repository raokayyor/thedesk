// Display labels only. Dates, grades and scoring continue to use the original CV.
const MONTH = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE_TAIL = new RegExp('\\b'+MONTH+'\\.?\\s*(?=(?:[|,;·:–—-]\\s*)?(?:\\d{1,4}\\b|present\\b|current\\b|expected\\b|predicted\\b|$|[|,;·:–—-]))[\\s\\S]*$', 'i');
const DEGREE = '(?:BSc|BA|BEng|MEng|MSci|MMath|MPhys|MChem|MA|MSc|LLB|LLM|MRes|MPhil|BBA|PhD)';
const tidy = value => String(value || '').replace(/\s+/g, ' ').trim();
function withoutDates(value) {
  return tidy(value).replace(DATE_TAIL, '').replace(/\b(?:19|20)\d\d\b[\s\S]*$/, '').replace(/[\s,;|·:()[\]–—-]+$/, '').trim();
}
export function cleanUniversityLabel(value) {
  const text = tidy(value).replace(/^(?:education|academic qualifications)\s*[:|·–—-]?\s*/i, '');
  const city = text.match(/City,\s*University of London/i);
  if (city) return city[0];
  const institution = text.split(/[|·;,\t]/)[0].replace(new RegExp('\\s+\\b'+DEGREE+'\\b[\\s\\S]*$', 'i'), '');
  return withoutDates(institution);
}
export function cleanCourseLabel(value) {
  return withoutDates(tidy(value).split(/[|·;\n]/)[0].replace(/\b(?:predicted|expected|achieved|awarded|classification)\b[\s\S]*$/i, ''));
}
export function degreeSubjectLabel(education) {
  const match = String(education || '').match(new RegExp('\\b'+DEGREE+'\\b\\s*(?:\\(Hons\\)\\s*)?([^\\n]+)', 'i'));
  if (!match) return null;
  return cleanCourseLabel(match[1].replace(/\bUniversity\b[\s\S]*$/i, '')) || null;
}
