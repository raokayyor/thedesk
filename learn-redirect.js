const defaults=document.currentScript?.dataset.default||'/learn.html';
const map={markets:'concepts',technicals:'concepts',interviews:'guides',applications:'guides',tests:'guides',guides:'firms',teasers:'teasers','enterprise-equity':'concept-ib-0',dcf:'concept-ib-1',wacc:'concept-ib-2','terminal-value':'concept-core-0','three-statements':'concept-ib-3'};
const raw=location.hash.slice(1)||new URLSearchParams(location.search).get('topic')||'';
const hash=raw?(map[raw]||raw):defaults.split('#')[1]||'';
location.replace('/learn.html'+location.search+(hash?'#'+encodeURIComponent(hash):''));
