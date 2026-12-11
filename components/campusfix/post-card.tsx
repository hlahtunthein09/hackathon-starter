import Link from 'next/link';
import type { PostCard as Card } from '@/features/campusfix/contracts';
import { interact } from '@/features/campusfix/actions';
import { ActionForm } from './action-form';
import { getPrivateNotes } from '@/features/campusfix/data';

const Hidden = ({ name, value }: { name: string; value: string }) => <input type="hidden" name={name} value={value} />;
export async function PostCard({ post, review = false, privateDetails = false }: { post: Card; review?: boolean; privateDetails?: boolean }) {
  const can = (action: Card['allowedActions'][number]) => post.allowedActions.includes(action);
  const details = privateDetails ? await getPrivateNotes(post.id) : null;
  const status = post.status?.replaceAll('_', ' ');
  return <article className="post-card" aria-labelledby={`title-${post.id}`}>
    <header>
      <p className="author">{post.authorLabel} <span className="muted">· {post.role}</span></p>
      <p className="post-meta"><time dateTime={post.createdAt}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(post.createdAt))}</time> · {post.type}</p>
    </header>
    <h2 id={`title-${post.id}`}><Link href={`/posts/${post.id}`}>{post.title}</Link></h2>
    <p className="post-body">{post.body}</p>
    <p className="post-meta">{post.category}{post.location && ` · ${post.location}`}</p>
    <p className="post-status">{status && <strong>{status}</strong>} {post.visibility === 'confidential' && ' · Confidential'} {post.moderation !== 'published' && ` · ${post.moderation}`}</p>
    {details?.error && <p className="form-error">{details.error}</p>}
    {details?.notes?.lastDecision && <p>Last review: {details.notes.lastDecision.action} · {details.notes.lastDecision.reason}</p>}
    {!!details?.notes?.flagReasons.length && <p>Flag reasons: {details.notes.flagReasons.map(reason => reason.replaceAll('_', ' ')).join(', ')}</p>}
    {post.response && <section className="staff-response" aria-label="Latest staff response"><strong>{post.response.authorLabel} · {post.response.role}</strong><p className="post-body">{post.response.body}</p><time dateTime={post.response.createdAt}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(post.response.createdAt))}</time></section>}
    {post.type === 'issue' && post.visibility === 'public' && post.moderation === 'published' && <p>{post.starCount} {post.starCount === 1 ? 'Star' : 'Stars'} · Support, not a measure of urgency</p>}
    <div className="post-actions">
      {can('star') && <ActionForm action={interact} label={post.viewerHasStar ? 'Remove Star' : 'Star this issue'} pressed={post.viewerHasStar}><Hidden name="id" value={post.id} /><Hidden name="action" value="star" /><Hidden name="supported" value={String(!post.viewerHasStar)} /></ActionForm>}
      {can('flag') && <details><summary>Flag post</summary><ActionForm action={interact} label="Send flag"><Hidden name="id" value={post.id} /><Hidden name="action" value="flag" /><label>Reason<select name="reason" required><option value="unrelated">Unrelated</option><option value="spam">Spam / advertising</option><option value="harassment">Harassment / personal attack</option><option value="misleading">Suspected misleading content</option><option value="private_info">Private information</option><option value="wrong_category">Wrong category</option></select></label></ActionForm></details>}
    </div>
    {can('respond') && <details><summary>Respond as assigned service</summary><ActionForm action={interact} label="Save staff response"><Hidden name="id" value={post.id} /><Hidden name="action" value="transition" /><Hidden name="expected" value={post.status!} /><label>Action<select name="next"><option value={post.status === 'open' ? 'in_progress' : 'respond'}>{post.status === 'open' ? 'Acknowledge and mark In Progress' : 'Add response'}</option></select></label><label>Response<textarea name="response" required minLength={1} maxLength={1000} /></label></ActionForm></details>}
    {(can('resolve') || can('reopen')) && <details><summary>{can('reopen') ? 'Reopen this issue' : 'Confirm resolution'}</summary><ActionForm action={interact} label={can('reopen') ? 'Reopen issue' : 'Mark Resolved'}><Hidden name="id" value={post.id} /><Hidden name="action" value="transition" /><Hidden name="expected" value={post.status!} /><Hidden name="next" value={can('reopen') ? 'open' : 'resolved'} /><label className="checkbox"><input type="checkbox" name="confirm" required />{can('reopen') ? 'I confirm that the issue needs more work.' : 'I confirm that my issue is resolved.'}</label></ActionForm></details>}
    {review && can('moderate') && <section className="review-actions"><h3>Independent review</h3><p>Keep confidential content restricted. Public feedback must be constructive and contain no named-person allegations.</p><ActionForm action={interact} label="Record review"><Hidden name="id" value={post.id} /><Hidden name="action" value="moderate" /><label>Decision<select name="decision"><option value="keep">Keep current visibility / dismiss flags</option><option value="hide">Hide post</option>{can('publish') && <option value="publish">Publish reviewed public-intent feedback</option>}</select></label><label>Reason<textarea name="reason" minLength={3} maxLength={500} required /></label>{can('publish') && <label className="checkbox"><input type="checkbox" name="safe" />I independently checked that publication contains no personal identity or allegations.</label>}</ActionForm></section>}
  </article>;
}
