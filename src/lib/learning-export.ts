import type { Competency,Assessment } from './competency-model';
import spec from '../content/competency.json';
export async function buildLogbook(name:string,bench:string,entries:Competency[],receipts:Assessment[],titles:Record<string,string>={}){
 const {jsPDF}=await import('jspdf');const pdf=new jsPDF();let y=20;
 const line=(text:string,size=11)=>{pdf.setFontSize(size);const lines=pdf.splitTextToSize(text.replace(/[^\x20-\x7E\n]/g,' '),174) as string[];for(const l of lines){if(y>276){pdf.addPage();y=20;}pdf.text(l,18,y);y+=size*.48+2;}};
 line('bench. | Learning logbook',20);line(`${name} | ${bench}`);line(`Exported ${new Date().toLocaleString()}`);line('Training evidence only. Recorded levels do not confer clinical authorisation. Supervisor qualifications are self-declared; verify locally.');
 for(const local of entries){const review=receipts.find(a=>a.id===local.id);const r=review?.snapshot||local;y+=7;line(`${r.date} | ${r.level}`,14);line(titles[r.procedure]||r.procedure);line(`Manual version: ${r.version} | Observation ID: ${r.id}`);
 for(const f of spec.fields)line(`${f.label}: ${r[f.id as keyof Competency]}`);
 line(`Unresolved safety concern: ${r.safetyConcern?'Yes':'No'}`);
 line(`Review: ${review?.status||(r.assessor?'Awaiting synced review':'Self-recorded, unsigned')}`);
 if(review?.signed_at)line(`${review.assessor_name} | ${review.qualification} | ${review.signed_at}\n${review.review_note||''}`);
 }
 for(let i=1;i<=pdf.getNumberOfPages();i++){pdf.setPage(i);pdf.setFontSize(9);pdf.text(`bench. | ${i} / ${pdf.getNumberOfPages()} | Personal learning record`,18,290);}
 return pdf;
}
export async function exportLogbook(name:string,bench:string,entries:Competency[],receipts:Assessment[],titles:Record<string,string>={}){(await buildLogbook(name,bench,entries,receipts,titles)).save(`bench-logbook-${bench}.pdf`);}
export async function progressImage(name:string,reviewed:number,learningDays:number):Promise<Blob>{
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=720;const c=canvas.getContext('2d');if(!c)throw Error('Image export unavailable');
 c.fillStyle='#10271f';c.fillRect(0,0,1080,720);c.fillStyle='#faf8ef';c.font='bold 64px system-ui';c.fillText('bench.',72,120);c.font='28px system-ui';c.fillText('My learning, one bench at a time.',72,182);
 c.font='bold 44px system-ui';c.fillText(name.slice(0,28)||'My learning',72,288);c.fillStyle='#e5bb77';c.font='bold 76px monospace';c.fillText(String(reviewed),72,420);c.fillText(String(learningDays),550,420);c.fillStyle='#faf8ef';c.font='28px system-ui';c.fillText('manuals reviewed',72,472);c.fillText('completed learning days',550,472);c.font='22px system-ui';c.fillText('Self-recorded learning progress. Not a competency certificate.',72,600);c.fillText(new Date().toLocaleDateString(),72,648);
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Export failed')),'image/png'));
}
