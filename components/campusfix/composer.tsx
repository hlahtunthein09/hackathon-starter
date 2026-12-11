'use client';
import { useState } from 'react';
import { categories, locations, roles } from '@/features/campusfix/contracts';
import { createPost } from '@/features/campusfix/actions';
import { ActionForm } from './action-form';

export function Composer({ role }: { role: typeof roles[number] }) {
  const [type, setType] = useState('issue');
  const [category, setCategory] = useState<string>(categories[0][0]);
  const selected = categories.find(c => c[0] === category)!;
  return <><p id="content-guidance" className="notice">Synthetic demo content only. Do not include names of other people, private room numbers, contact details or real allegations. Confidential reports are restricted to you and assigned independent reviewers. Academic feedback always starts in review.</p>
    <label>Post type<select value={type} onChange={event => setType(event.target.value)}><option value="issue">Issue report</option>{role !== 'student' && <option value="announcement">Public announcement</option>}</select></label>
    <ActionForm key={type} action={createPost} label={type === 'issue' ? 'Submit issue' : 'Publish announcement'}>
      <input type="hidden" name="type" value={type} />
      {type === 'issue' ? <>
        <label>Category<select name="category" value={category} onChange={event => setCategory(event.target.value)}>{['Dormitory','University'].map(group => <optgroup key={group} label={group}>{categories.filter(c => c[1] === group).map(c => <option key={c[0]} value={c[0]}>{c[2]}</option>)}</optgroup>)}</select></label>
        <label>Public building / shared area {selected[4] ? '(required)' : '(optional)'}<select name="location" key={selected[1]} required={selected[4]}><option value="">Choose a sample location</option>{locations.filter(l => l[2] === selected[1]).map(l => <option key={l[0]} value={l[0]}>{l[1]}</option>)}</select></label>
        <p className="muted">Sample service route: {selected[3]}. Routing is in-app discovery, not external delivery.</p>
        <label className="checkbox"><input type="checkbox" name="anonymous" />Post anonymously; my trusted role remains visible</label>
        <label className="checkbox"><input type="checkbox" name="confidential" />Keep confidential; never publish publicly</label>
      </> : <>
        <label>Announcement category<select name="category"><option value={{ teacher: 'academic', staff: 'service', office: 'administrative', student: 'academic' }[role]}>{role === 'teacher' ? 'Academic' : role === 'staff' ? 'Service' : 'Administrative'}</option></select></label>
        <label>Relevant Feed audience<select name="audience"><option value="all">All members</option>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select></label><p>Announcements are public in Home Feed. Audience controls relevance only.</p>
      </>}
      <label>Title (3–100 characters)<input name="title" required minLength={3} maxLength={100} aria-describedby="content-guidance" /></label>
      <label>Description (10–1500 characters)<textarea name="body" required minLength={10} maxLength={1500} rows={6} aria-describedby="content-guidance" /></label>
      <label className="checkbox"><input name="synthetic" type="checkbox" required />I am using synthetic demo content only.</label>
    </ActionForm></>;
}
