'use client';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import { categories, locations, roles } from '@/features/campusfix/contracts';
import { createPost } from '@/features/campusfix/actions';
import { PriorityField } from './priority-field';
import { ActionForm } from './action-form';

export function Composer({ role, initialType = 'issue' }: { role: typeof roles[number]; initialType?: string }) {
  const [type, setType] = useState(initialType === 'announcement' && role !== 'student' ? 'announcement' : 'issue');
  const [category, setCategory] = useState<string>(categories[0][0]);
  const [confidential, setConfidential] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState('');
  const imageRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  function clearImage() { setPreview(null); setImageError(''); if (imageRef.current) imageRef.current.value = ''; }
  const selected = categories.find(c => c[0] === category)!;
  return <div className="form-panel">
    <p className="form-intro">A clear report helps the right people understand the problem and respond.</p>
    {role !== 'student' && <label htmlFor="post-type">What would you like to share?<select id="post-type" value={type} onChange={event => { setType(event.target.value); clearImage(); }}><option value="issue">Issue report</option><option value="announcement">Public announcement</option></select></label>}
    <ActionForm key={type} action={createPost} preserveValues label={type === 'issue' ? 'Submit issue' : 'Publish announcement'} pendingLabel={preview ? 'Validating and uploading…' : 'Saving…'}>
      <input type="hidden" name="type" value={type}/>
      <input type="hidden" name="imageExpected" value={preview ? 'true' : 'false'}/>
      {type === 'issue' ? <div className="form-section">
        <h2>What is the problem?</h2>
        <label htmlFor="post-category">Category<select id="post-category" name="category" value={category} onChange={event => { setCategory(event.target.value); clearImage(); }}>{['Dormitory', 'University'].map(group => <optgroup key={group} label={group}>{categories.filter(c => c[1] === group).map(c => <option key={c[0]} value={c[0]}>{c[2]}</option>)}</optgroup>)}</select></label>
        <label htmlFor="post-location">Building or shared area {selected[4] ? '(required)' : '(optional)'}<select id="post-location" name="location" key={selected[1]} required={selected[4]} aria-describedby="location-guidance"><option value="">Choose a sample location</option>{locations.filter(l => l[2] === selected[1]).map(l => <option key={l[0]} value={l[0]}>{l[1]}</option>)}</select></label>
        <p className="muted" id="location-guidance">Use a shared area, not a private room number. Categories help the responsible team find public reports in CampusFix.</p>
      </div> : <div className="form-section">
        <h2>Who is this update for?</h2>
        <label htmlFor="announcement-category">Announcement category<select id="announcement-category" name="category"><option value={{ teacher: 'academic', staff: 'service', office: 'administrative', student: 'academic' }[role]}>{role === 'teacher' ? 'Academic' : role === 'staff' ? 'Service' : 'Administrative'}</option></select></label>
        <label htmlFor="post-audience">Relevant Feed audience<select id="post-audience" name="audience" aria-describedby="audience-guidance"><option value="all">All members</option>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select></label>
        <p className="muted" id="audience-guidance">All announcements are public in Home. This choice helps the selected audience find yours in Relevant Feed.</p>
      </div>}
      <div className="form-section">
        <h2>{type === 'issue' ? 'Describe the issue' : 'Write your announcement'}</h2>
        <p id="content-guidance" className="muted">Use synthetic demo content only. Leave out other people’s names, contact details, private room numbers and real allegations.</p>
        <label htmlFor="post-title">Title <small>3–100 characters</small><input id="post-title" name="title" required minLength={3} maxLength={100} aria-describedby="content-guidance" placeholder={type === 'issue' ? 'What needs attention?' : 'What should the community know?'}/></label>
        <label htmlFor="post-body">Description <small>10–1500 characters</small><textarea id="post-body" name="body" required minLength={10} maxLength={1500} rows={6} aria-describedby="content-guidance" placeholder={type === 'issue' ? 'Describe what happened, where, and how it affects the shared space.' : undefined}/></label>
      </div>
      {type === 'issue' && <PriorityField/>}
      {type === 'issue' && !confidential && category !== 'uni-academic' && <div className="image-attachment form-section">
        <h2>Add a photo <span className="muted">Optional</span></h2>
        <label htmlFor="post-image"><span><ImagePlus size={19} aria-hidden="true"/>One image · JPEG, PNG or WebP</span><input id="post-image" ref={imageRef} type="file" name="image" accept="image/jpeg,image/png,image/webp" aria-describedby="image-guidance" onChange={event => { const file = event.target.files?.[0]; setPreview(null); setImageError(''); if (!file) return; if (file.size > 3 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setImageError('Choose one JPEG, PNG or WebP image up to 3 MB.'); event.target.value = ''; return; } setPreview(URL.createObjectURL(file)); }}/></label>
        <p className="muted" id="image-guidance">Up to 3 MB. No faces, private room details or personal information. Images are checked before publication.</p>
        {imageError && <p className="form-error" role="alert">{imageError}</p>}
        {preview && <div className="attachment-preview"><Image src={preview} alt="Selected image preview" width={640} height={480} unoptimized/><button type="button" onClick={clearImage} className="quiet-button"><X size={16} aria-hidden="true"/>Remove image</button></div>}
      </div>}
      {type === 'issue' && <fieldset className="privacy-field form-section"><legend>Who can see your report?</legend>
        <label className="checkbox" htmlFor="post-anonymous"><input id="post-anonymous" type="checkbox" name="anonymous" aria-describedby="anonymous-guidance"/><span><strong>Post anonymously</strong><small id="anonymous-guidance">Hide your name from readers. Your trusted role is still shown. This does not make the report private.</small></span></label>
        <label className="checkbox" htmlFor="post-confidential"><input id="post-confidential" type="checkbox" name="confidential" checked={confidential} aria-describedby="confidential-guidance" onChange={event => { setConfidential(event.target.checked); clearImage(); }}/><span><strong>Keep confidential</strong><small id="confidential-guidance">Only you and assigned independent reviewers can read it. Never public; no image attachments.</small></span></label>
        <p className="privacy-summary">{category === 'uni-academic' ? 'Academic feedback always starts in independent review. Images are not allowed. Confidential feedback stays private.' : confidential ? 'Your report will stay private. Ordinary service staff cannot access confidential reports.' : 'Your report will be public. Responsible staff can find it and respond in CampusFix.'}</p>
      </fieldset>}
      <div className="submit-guidance"><label className="checkbox" htmlFor="post-synthetic"><input id="post-synthetic" name="synthetic" type="checkbox" required/><span>I am using synthetic demo content only.</span></label><p className="muted">Check the details and privacy choices before submitting.</p></div>
    </ActionForm>
  </div>;
}
