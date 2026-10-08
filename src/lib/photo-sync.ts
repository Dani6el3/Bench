import { supabase } from './supabase';
import { getOwner,getState,updateState } from './store';
import { photoAction } from './photos';
const bucket='bench-personal';
let busy=false;
const transferred=new Set<string>();
export let deletingPhotos=false;
export async function syncPhotos(owner:string){
 if(!supabase||busy||deletingPhotos||getOwner()!==owner)return;
 busy=true;
 try{
  const local=await photoAction('list',undefined,true,owner);
  if(getOwner()!==owner)return;
  // Older and guest-imported photographs acquire manifests without discarding blobs.
  const records={...getState().engagement};let changed=false;
  for(const p of local)if(!records[`photo:${p.id}`]){records[`photo:${p.id}`]={type:'photo',id:p.id,procedureId:p.procedureId,caption:p.caption,at:p.at,mime:p.blob.type as 'image/jpeg',deleted:false};changed=true;}
  if(changed)updateState({engagement:records});
  for(const record of Object.values(records)){
   if(record.type!=='photo')continue;
   if(getOwner()!==owner||deletingPhotos)return;
   const path=`${owner}/${record.id}`;
   const photo=local.find(p=>p.id===record.id);
   if(record.deleted){
    const {error}=await supabase.storage.from(bucket).remove([path]);if(error)throw error;
    if(photo)await photoAction('delete',record.id,true,owner);
   }else if(photo){
    if(transferred.has(path))continue;
    const {error}=await supabase.storage.from(bucket).upload(path,photo.blob,{upsert:false,contentType:record.mime});
    if(error&& !['409','Duplicate'].includes(String((error as {statusCode?:string}).statusCode))&&!/already exists/i.test(error.message))throw error;
    transferred.add(path);
   }else{
    const {data,error}=await supabase.storage.from(bucket).download(path);
    if(error)throw error;
    if(getOwner()===owner)await photoAction('put',{id:record.id,procedureId:record.procedureId,caption:record.caption,at:record.at,blob:data},true,owner);
    transferred.add(path);
   }
  }
 }finally{busy=false;}
}
export async function removeCloudPhotos(owner:string){
 if(!supabase)throw new Error('Reconnect to remove photos');
 deletingPhotos=true;
 try{
  if(busy)throw new Error('Photo sync is finishing. Retry deletion.');
  while(true){
   const {data,error}=await supabase.storage.from(bucket).list(owner,{limit:100});if(error)throw error;
   if(!data?.length)break;
   const result=await supabase.storage.from(bucket).remove(data.map(p=>`${owner}/${p.name}`));if(result.error)throw result.error;
  }
 }catch(error){deletingPhotos=false;throw error;}
}
export function resumePhotoSync(){deletingPhotos=false;}
