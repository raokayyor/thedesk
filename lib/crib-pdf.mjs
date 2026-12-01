import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
const clean=s=>String(s||'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/·/g,' | ').replace(/→/g,' / ').replace(/[^\x20-\x7e£]/g,'');
export async function cribPdf(doc){
 const pdf=await PDFDocument.create(),page=pdf.addPage([595.28,841.89]),font=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold),serif=await pdf.embedFont(StandardFonts.TimesRomanBold),ink=rgb(.12,.17,.18),muted=rgb(.38,.43,.43),amber=rgb(.62,.39,.1),margin=34,gap=18,colWidth=(page.getWidth()-margin*2-gap)/2;
 const lines=(text,width,size,f=font)=>{const result=[];let line='';for(const word of clean(text).split(/\s+/)){if(!word)continue;const next=line?line+' '+word:word;if(f.widthOfTextAtSize(next,size)>width&&line){result.push(line);line=word;}else line=next;}if(line)result.push(line);return result;};
 let y=page.getHeight()-margin;
 const draw=(text,{x=margin,width=page.getWidth()-margin*2,size=10.5,f=font,color=ink}={})=>{for(const line of lines(text,width,size,f)){page.drawText(line,{x,y,size,font:f,color});y-=size*1.3;}};
 draw('The Desk',{size:20,f:serif});draw('FINANCE CAREER COACH',{size:7.5,f:bold,color:muted});y-=10;draw(doc.title,{size:15,f:serif});y-=9;
 draw(doc.sections[0].title,{size:10.5,f:bold});y-=3;draw(doc.sections[0].text,{size:10.5});for(const p of doc.sections[0].prompts||[])draw('Personalise: '+p,{size:8.5,color:amber});y-=14;
 const top=y;let col=0;
 for(const [index,s] of doc.sections.slice(1).entries()){
  if(index===2&&col===0){col=1;y=top;}
  const pieces=[s.text,...(s.parts||[]).map(p=>(p.gap?'[Add] ':'')+p.text),...(s.stories||[]).flatMap(t=>[t.title+': '+t.text,'Prepare: '+t.prompt]),...(s.items||[]),...(s.prompts||[]).map(p=>'Personalise: '+p)].filter(Boolean);
  const height=20+pieces.reduce((n,p)=>n+lines(p,colWidth,10.5).length*13.65+5,0);
  if(y-height<margin+25&&col===0){col=1;y=top;}
  if(y-height<margin+20)throw Error('Crib content exceeds the one-page layout');
  const x=margin+col*(colWidth+gap);draw(s.title,{x,width:colWidth,size:10.5,f:bold});y-=4;
  for(const p of pieces){draw(p,{x,width:colWidth,size:10.5,color:/^\[Add|^Personalise:/.test(p)?amber:ink});y-=5;}y-=12;
 }
 page.drawText('Use your own words. Add only facts you can stand behind.',{x:margin,y:22,size:7.5,font,color:muted});pdf.setTitle(doc.title);pdf.setAuthor('The Desk');return pdf.save();
}
