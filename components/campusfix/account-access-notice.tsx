import { accountAccess, type MembershipContext } from '@/features/campusfix/membership';

export function AccountAccessNotice({ context }: { context: MembershipContext }) {
  const access = accountAccess(context);
  if (access.state === 'active') return null;
  return <div className="guest-welcome" role={access.state === 'unavailable' ? 'alert' : undefined}>
    <div><strong>{access.title}</strong><p>{access.description}</p></div>
    {access.href && <a href={access.href} className="text-action">{access.actionLabel}</a>}
  </div>;
}
