import Link from 'next/link';
import type { PostCard as Card } from '@/features/campusfix/contracts';
import { interact } from '@/features/campusfix/actions';
import { ActionForm } from './action-form';
import { getPrivateNotes } from '@/features/campusfix/data';
import Image from 'next/image';
import {CircleDot,Clock3,CheckCircle2,Shield,MapPin,Megaphone,MessageSquareText,ArrowUpRight} from 'lucide-react';

const Hidden = ({ name, value }: { name: string; value: string }) => <input type="hidden" name={name} value={value} />;
export async function PostCard({ post, review = false, privateDetails = false }: { post: Card; review?: boolean; privateDetails?: boolean }) {
  const can = (action: Card['allowedActions'][number]) => post.allowedActions.includes(action);
  const details = privateDetails ? await getPrivateNotes(post.id) : null;
  const status = post.status?.replaceAll('_', ' ');
  const StatusIcon=post.status==='resolved'?CheckCircle2:post.status==='in_progress'?Clock3:CircleDot;
  return <article className={`post-card ${post.type==='announcement'?'announcement-card':''} ${post.withdrawn?'withdrawn-card':''}`} data-status={post.status} aria-labelledby={`title-${post.id}`}>
    <header className="post-author-row"><span className={`avatar ${post.authorLabel.startsWith('Anonymous')?'anonymous-avatar':''}`}>{post.authorLabel.startsWith('Anonymous')?<Shield size={22}/>:post.type==='announcement'?<Megaphone size={22}/>:post.authorLabel.split(' ').map(s=>s[0]).slice(0,2).join('')}</span><div className="author-details">
      <p className="author">{post.authorLabel} <span className="author-role">{post.role}</span></p>
      <p className="post-meta"><time dateTime={post.createdAt}>{new Intl.DateTimeFormat('en-GB', { month:'short',day:'numeric',hour:'numeric',minute:'2-digit', timeZone: 'Asia/Bangkok' }).format(new Date(post.createdAt))}</time>{post.editedAt?' · Edited':''} · {post.type==='announcement'?'Public announcement':post.category}</p></div>
      {post.status&&<span className={`status-label status-${post.status}`}><StatusIcon size={15} strokeWidth={2.3}/>{status}</span>}
    </header>
    <h2 id={`title-${post.id}`}><Link href={`/posts/${post.id}`}>{post.title}</Link></h2>
    {post.type==='issue'&&post.priority&&<p className={`reported-priority priority-${post.priority}`} title="Reporter's assessment of urgency">Reported priority: {post.priority}</p>}
    <p className="post-body">{post.body}</p>
    {post.location&&<p className="post-location"><MapPin size={15}/>{post.location}</p>}
    {(post.visibility==='confidential'||post.moderation!=='published'||post.withdrawn)&&<p className="post-status">{post.withdrawn?'Withdrawn':post.visibility==='confidential'?'Confidential':''}{!post.withdrawn&&post.moderation!=='published'?` · ${post.moderation}`:''}</p>}
    {post.image&&<figure className="post-image"><a href={post.image.src} target="_blank" rel="noreferrer" aria-label="Inspect report image in a new tab"><Image src={post.image.src} alt={post.image.alt} width={post.image.width} height={post.image.height} sizes="(max-width:740px) 100vw, (max-width:1180px) 70vw, 680px" unoptimized={post.image.src.startsWith('/api/')} /><span><ArrowUpRight size={15}/>View image</span></a>{post.image.src.startsWith('/images/')&&<figcaption>Illustrative demo image</figcaption>}</figure>}
    {details?.error && <p className="form-error">{details.error}</p>}
    {details?.notes?.lastDecision && <p>Last review: {details.notes.lastDecision.action} · {details.notes.lastDecision.reason}</p>}
    {!!details?.notes?.flagReasons.length && <p>Flag reasons: {details.notes.flagReasons.map(reason => reason.replaceAll('_', ' ')).join(', ')}</p>}
    {post.response && <section className="staff-response" aria-label="Latest staff response"><div><MessageSquareText size={17}/><strong>Service update · {post.response.authorLabel}</strong></div>{post.type==='issue'&&post.priority&&<p className={`reported-priority priority-${post.priority}`} title="Reporter's assessment of urgency">Reported priority: {post.priority}</p>}
    <p className="post-body">{post.response.body}</p><time dateTime={post.response.createdAt}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(post.response.createdAt))}</time></section>}
    <div className="post-actions">
      {can('star') ? <ActionForm star action={interact} label={`${post.viewerHasStar?'Supported':'Support'} · ${post.starCount}`} pressed={post.viewerHasStar}><Hidden name="id" value={post.id} /><Hidden name="action" value="star" /><Hidden name="supported" value={String(!post.viewerHasStar)} /></ActionForm>:post.type==='issue'&&post.visibility==='public'&&post.moderation==='published'&&<p className="public-support">{post.starCount} {post.starCount===1?'Star':'Stars'} of support</p>}
      {can('edit')&&<Link className="text-action" href={`/posts/${post.id}/edit`}>Edit post</Link>}
      {can('flag') && <details><summary>Flag post</summary><ActionForm action={interact} label="Send flag"><Hidden name="id" value={post.id} /><Hidden name="action" value="flag" /><label>Reason<select name="reason" required><option value="unrelated">Unrelated</option><option value="spam">Spam / advertising</option><option value="harassment">Harassment / personal attack</option><option value="misleading">Suspected misleading content</option><option value="private_info">Private information</option><option value="wrong_category">Wrong category</option></select></label></ActionForm></details>}
    </div>
    {can('withdraw')&&<details><summary>Withdraw post</summary><ActionForm action={interact} label="Withdraw my post"><Hidden name="id" value={post.id}/><Hidden name="action" value="withdraw"/><Hidden name="version" value={String(post.version)}/><label className="checkbox"><input type="checkbox" name="confirm" required/>Remove this post from public access while preserving its history.</label></ActionForm></details>}
    {can('respond') && <details><summary>Respond as assigned service</summary><ActionForm action={interact} label="Save staff response"><Hidden name="id" value={post.id} /><Hidden name="action" value="transition" /><Hidden name="expected" value={post.status!} /><label>Action<select name="next"><option value={post.status === 'open' ? 'in_progress' : 'respond'}>{post.status === 'open' ? 'Acknowledge and mark In Progress' : 'Add response'}</option></select></label><label>Response<textarea name="response" required minLength={1} maxLength={1000} /></label></ActionForm></details>}
    {(can('resolve') || can('reopen')) && <details><summary>{can('reopen') ? 'Reopen this issue' : 'Confirm resolution'}</summary><ActionForm action={interact} label={can('reopen') ? 'Reopen issue' : 'Mark Resolved'}><Hidden name="id" value={post.id} /><Hidden name="action" value="transition" /><Hidden name="expected" value={post.status!} /><Hidden name="next" value={can('reopen') ? 'open' : 'resolved'} /><label className="checkbox"><input type="checkbox" name="confirm" required />{can('reopen') ? 'I confirm that the issue needs more work.' : 'I confirm that my issue is resolved.'}</label></ActionForm></details>}
    {review && can('moderate') && <section className="review-actions"><h3>Independent review</h3><p>Keep confidential content restricted. Public feedback must be constructive and contain no named-person allegations.</p><ActionForm action={interact} label="Record review"><Hidden name="id" value={post.id} /><Hidden name="action" value="moderate" /><Hidden name="version" value={String(post.version)}/><label>Decision<select name="decision"><option value="keep">Keep current visibility / dismiss flags</option><option value="hide">Hide post</option>{can('publish') && <option value="publish">Publish reviewed public-intent feedback</option>}</select></label><label>Reason<textarea name="reason" minLength={3} maxLength={500} required /></label>{can('publish') && <label className="checkbox"><input type="checkbox" name="safe" />I independently checked that publication contains no personal identity or allegations.</label>}</ActionForm></section>}
  </article>;
}
