import { z } from 'zod';

export const blockIds = ['aim','principle','specimen','materials','safety','procedure','qc','results','reporting','significance','errors','cases','qa','references'] as const;
const id = z.string().regex(/^[a-z0-9-]+$/);
const statement = z.object({ text: z.string().min(1), tier: z.enum(['LOCAL','STD','TEXT']).optional(), sourceIds: z.array(id), confirmIds: z.array(id).default([]) }).superRefine((s,c)=>{
  if (s.tier && (!s.sourceIds.length || !s.text.includes(`[${s.tier}]`))) c.addIssue({code:'custom',message:'Tier needs visible tag and source'});
  if (!s.tier && (!s.confirmIds.length || !s.text.includes('[CONFIRM AT BENCH:'))) c.addIssue({code:'custom',message:'Unsourced content must be an explicit confirmation request'});
});
export const manualSchema = z.object({
  schemaVersion:z.literal(2), id, bench:id, department:id, title:z.string(), version:z.string(), updatedAt:z.string(), status:z.literal('draft-local-confirmation'), scope:z.string(),
  blocks:z.array(z.object({id:z.enum(blockIds),title:z.string(),claims:z.array(statement),table:z.object({columns:z.array(z.string()),rows:z.array(z.array(statement))}).optional()})).length(14),
  cases:z.array(z.object({id,title:z.string(),scenario:z.string(),questions:z.array(z.string()),answer:statement})).min(2).max(3),
  qa:z.array(z.object({id,kind:z.enum(['recall','reasoning','viva']),question:z.string(),answer:statement})).min(10),
  confirmFlags:z.array(z.object({id,priority:z.enum(['high','routine']),check:z.string(),evidence:z.string()})),
  sources:z.array(z.object({id,tier:z.enum(['LOCAL','STD','TEXT']),title:z.string(),version:z.string(),url:z.string().url().optional(),locator:z.string(),limitations:z.string()})),
}).superRefine((m,c)=>{
  if(m.blocks.map(b=>b.id).join()!==blockIds.join()) c.addIssue({code:'custom',message:'Required block order differs'});
  for(const list of [m.blocks,m.sources,m.confirmFlags,m.cases,m.qa]) if(new Set(list.map(x=>x.id)).size!==list.length) c.addIssue({code:'custom',message:'Duplicate ID'});
  const statements=[...m.blocks.flatMap(b=>[...b.claims,...(b.table?.rows.flat()||[])]),...m.cases.map(x=>x.answer),...m.qa.map(x=>x.answer)];
  for(const s of m.sources) if(s.tier!=='LOCAL'&&!s.url) c.addIssue({code:'custom',message:`External source URL missing: ${s.id}`});
  for(const s of statements){
    for(const ref of s.sourceIds) if(!m.sources.some(x=>x.id===ref && x.tier===s.tier)) c.addIssue({code:'custom',message:`Missing source or mismatched tier: ${ref}`});
    for(const ref of s.confirmIds) if(!m.confirmFlags.some(x=>x.id===ref)) c.addIssue({code:'custom',message:`Unknown confirm flag: ${ref}`});
  }
  for(const flag of m.confirmFlags) if(!statements.some(s=>s.confirmIds.includes(flag.id))) c.addIssue({code:'custom',message:`Unused confirmation: ${flag.id}`});
  for(const b of m.blocks) if(b.table?.rows.some(r=>r.length!==b.table!.columns.length)) c.addIssue({code:'custom',message:'Table width mismatch'});
});
export type BenchManual = z.infer<typeof manualSchema>;
