import { notFound } from 'next/navigation';
import { z } from 'zod';
import { Shell } from '@/components/campusfix/shell';
import { PostCard } from '@/components/campusfix/post-card';
import { getContext, getFeed } from '@/features/campusfix/data';
export const metadata = { title: 'Post | KBU CampusFix' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const context = await getContext();
  let result = await getFeed('home', id);
  if (!result.error && !result.posts.length && context.viewer?.approved) result = await getFeed('mine', id);
  if (!result.error && !result.posts.length && context.viewer?.reviewer) result = await getFeed('review', id);
  if (!result.error && !result.posts.length) notFound();
  return <Shell><h1>Post</h1>{result.error ? <p className="notice" role="alert">{result.error}</p> : result.posts.map(post => <PostCard key={post.id} post={post} review={context.viewer?.reviewer} privateDetails={context.viewer?.approved} />)}</Shell>;
}
