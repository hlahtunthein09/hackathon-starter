import { notFound } from 'next/navigation';

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string; persona?: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { UiCheck } = await import('@/components/campusfix/ui-check');
  const params = await searchParams;
  const state = ['demo', 'worst', 'empty', 'priority', 'access'].includes(params.state ?? '') ? params.state! : 'demo';
  const persona = ['guest', 'member', 'owner', 'staff', 'reviewer'].includes(params.persona ?? '') ? params.persona! : 'guest';
  return <UiCheck state={state} persona={persona}/>;
}
