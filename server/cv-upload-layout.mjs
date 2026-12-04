import {unzipSync,strFromU8} from 'fflate';
import {PDFDocument} from 'pdf-lib';
import {layoutCheck} from '../lib/cv-template-check.mjs';
export function wordLayoutFacts(buffer){const wanted=new Set(['word/document.xml','word/_rels/document.xml.rels','docProps/app.xml']);const zip=unzipSync(new Uint8Array(buffer),{filter:entry=>wanted.has(entry.name)&&entry.originalSize<=4*1024*1024});return{kind:'docx',documentXml:zip['word/document.xml']?strFromU8(zip['word/document.xml']):'',relsXml:zip['word/_rels/document.xml.rels']?strFromU8(zip['word/_rels/document.xml.rels']):'',appXml:zip['docProps/app.xml']?strFromU8(zip['docProps/app.xml']):''}}
export async function pdfLayoutFacts(buffer){const pdf=await PDFDocument.load(buffer,{ignoreEncryption:true,updateMetadata:false});return{kind:'pdf',pages:pdf.getPageCount(),producer:pdf.getProducer()||'',creator:pdf.getCreator()||''}}
export async function uploadLayoutNotes(buffer,kind,text){const facts=kind==='docx'?wordLayoutFacts(buffer):kind==='pdf'?await pdfLayoutFacts(buffer):null;return layoutCheck(text,facts)}
