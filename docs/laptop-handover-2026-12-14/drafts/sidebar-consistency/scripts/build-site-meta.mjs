import {readdir,readFile,writeFile} from 'node:fs/promises';
import {siteOrigin,siteUrl} from '../lib/site-url.mjs';
const root=new URL('../',import.meta.url),origin=siteOrigin();
const pages=(await readdir(root)).filter(f=>f.endsWith('.html'));
for(const page of pages){
 const file=new URL(page,root),before=await readFile(file,'utf8');
 const path=page==='index.html'?'/':page==='admin-funnel.html'?'/admin/funnel':page==='admin-sessions.html'?'/admin/sessions':'/'+page,canonical=siteUrl(path);
 let html=before.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>\s*/gi,'').replace(/<meta\b[^>]*(?:property|name)=["'](?:og:url|twitter:url)["'][^>]*>\s*/gi,'');
 if(!/<head\b/i.test(html))html=html.replace(/(<html\b[^>]*>)/i,'$1<head></head>');
 html=html.replace(/(<head\b[^>]*>)/i,'$1\n<link rel="canonical" href="'+canonical+'">\n<meta property="og:url" content="'+canonical+'">');
 if(!html.includes('src="/testing-analytics.js'))html=html.replace('</head>','<script src="/testing-analytics.js?v=20261201-funnel-v2" defer></script></head>');
 if(!html.includes('data-desk-brand-assets'))html=html.replace('</head>',"<link rel=\"stylesheet\" href=\"/brand-header.css?v=20261201-tagline\" data-desk-brand-assets><script src=\"/brand-header.js?v=20261201-tagline\" defer></script></head>");
 html=html.replace(/https:\/\/thedesk\.vercel\.app/g,origin);
 if(html!==before)await writeFile(file,html);
}
// Only public discovery pages; private results/accounts are never indexed here.
const publicPages=['/','/about.html','/one-to-one.html','/membership-start.html','/privacy.html','/how-we-score.html'];
await writeFile(new URL('sitemap.xml',root),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+publicPages.map(p=>'  <url><loc>'+siteUrl(p)+'</loc></url>').join('\n')+'\n</urlset>\n');
await writeFile(new URL('robots.txt',root),'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /result-final-design.html\nDisallow: /deep-assessment.html\nDisallow: /account\nSitemap: '+siteUrl('/sitemap.xml')+'\n');
console.log('Canonical metadata updated for '+pages.length+' pages: '+origin);
