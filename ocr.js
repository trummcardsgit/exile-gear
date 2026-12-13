'use strict';
let ocrWorker=null,ocrLoad=null,ocrProgress=()=>{};
async function recognizePhoto(image,progress){
 if(!image)throw Error('Bitte zuerst ein Foto aufnehmen.');ocrProgress=progress;
 if(!globalThis.Tesseract){if(!ocrLoad)ocrLoad=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';s.onload=resolve;s.onerror=()=>{s.remove();ocrLoad=null;reject(Error('Texterkennung konnte nicht geladen werden. Internetverbindung prüfen oder Werte von Hand eingeben.'))};document.head.append(s)});await ocrLoad;}
 try{if(!ocrWorker)ocrWorker=await Tesseract.createWorker(['deu','eng'],1,{logger:m=>ocrProgress(m.status==='recognizing text'?'Text wird erkannt … '+Math.round(m.progress*100)+' %':'Texterkennung wird vorbereitet …')});const {data}=await ocrWorker.recognize(image);if(!data.text.trim())throw Error('Kein Text erkannt. Bitte näher fotografieren.');return data.text.trim();}catch(e){if(ocrWorker)await ocrWorker.terminate().catch(()=>{});ocrWorker=null;throw e;}
}
