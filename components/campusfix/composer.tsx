'use client';
import { useState,useRef,useEffect } from 'react';
import Image from 'next/image';
import {ImagePlus,X} from 'lucide-react';
import { categories, locations, roles } from '@/features/campusfix/contracts';
import { createPost } from '@/features/campusfix/actions';
import { PriorityField } from './priority-field';
import { ActionForm } from './action-form';

export function Composer({ role,initialType='issue' }: { role: typeof roles[number];initialType?:string }) {
  const [type, setType] = useState(initialType==='announcement'&&role!=='student'?'announcement':'issue');
  const [category, setCategory] = useState<string>(categories[0][0]);
  const [confidential,setConfidential]=useState(false);
  const [preview,setPreview]=useState<string|null>(null);
  const [imageError,setImageError]=useState('');
  const imageRef=useRef<HTMLInputElement>(null);
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
  function clearImage(){setPreview(null);setImageError('');if(imageRef.current)imageRef.current.value='';}
  const selected = categories.find(c => c[0] === category)!;
  return <><p id="content-guidance" className="notice">Synthetic demo content only. Do not include names of other people, private room numbers, contact details or real allegations. Confidential reports are restricted to you and assigned independent reviewers. Academic feedback always starts in review.</p>
    <label>Post type<select value={type} onChange={event => {setType(event.target.value);clearImage();}}><option value="issue">Issue report</option>{role !== 'student' && <option value="announcement">Public announcement</option>}</select></label>
    <ActionForm key={type} action={createPost} label={type === 'issue' ? 'Submit issue' : 'Publish announcement'} pendingLabel={preview?'Validating and uploading…':'Saving…'}>
      <input type="hidden" name="type" value={type} />
      {type === 'issue' ? <>
        <PriorityField/>
        <label>Category<select name="category" value={category} onChange={event => {setCategory(event.target.value);clearImage();}}>{['Dormitory','University'].map(group => <optgroup key={group} label={group}>{categories.filter(c => c[1] === group).map(c => <option key={c[0]} value={c[0]}>{c[2]}</option>)}</optgroup>)}</select></label>
        <label>Public building / shared area {selected[4] ? '(required)' : '(optional)'}<select name="location" key={selected[1]} required={selected[4]}><option value="">Choose a sample location</option>{locations.filter(l => l[2] === selected[1]).map(l => <option key={l[0]} value={l[0]}>{l[1]}</option>)}</select></label>
        <p className="muted">Sample service route: {selected[3]}. Routing is in-app discovery, not external delivery.</p>
        <label className="checkbox"><input type="checkbox" name="anonymous" />Post anonymously; my trusted role remains visible</label>
        <label className="checkbox"><input type="checkbox" name="confidential" checked={confidential} onChange={e=>{setConfidential(e.target.checked);clearImage();}}/>Keep confidential; never publish publicly</label>
      </> : <>
        <label>Announcement category<select name="category"><option value={{ teacher: 'academic', staff: 'service', office: 'administrative', student: 'academic' }[role]}>{role === 'teacher' ? 'Academic' : role === 'staff' ? 'Service' : 'Administrative'}</option></select></label>
        <label>Relevant Feed audience<select name="audience"><option value="all">All members</option>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select></label><p>Announcements are public in Home Feed. Audience controls relevance only.</p>
      </>}
      <label>Title (3–100 characters)<input name="title" required minLength={3} maxLength={100} aria-describedby="content-guidance" /></label>
      <label>Description (10–1500 characters)<textarea name="body" required minLength={10} maxLength={1500} rows={6} aria-describedby="content-guidance" /></label>
      {type==='issue'&&!confidential&&category!=='uni-academic'&&<div className="image-attachment"><label><span><ImagePlus size={19}/>Attach one image <small>Optional · JPEG, PNG or WebP · up to 3 MB</small></span><input ref={imageRef} type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={event=>{const file=event.target.files?.[0];setPreview(null);setImageError('');if(!file)return;if(file.size>3*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){setImageError('Choose one JPEG, PNG or WebP image up to 3 MB.');event.target.value='';return;}setPreview(URL.createObjectURL(file));}}/></label>{imageError&&<p className="form-error" role="alert">{imageError}</p>}{preview&&<div className="attachment-preview"><Image src={preview} alt="Selected image preview" width={640} height={480} unoptimized/><button type="button" onClick={clearImage} className="quiet-button"><X size={16}/>Remove image</button></div>}<p className="muted">No faces, private room details or personal information. Images are validated before publication.</p></div>}
      <label className="checkbox"><input name="synthetic" type="checkbox" required />I am using synthetic demo content only.</label>
    </ActionForm></>;
}
