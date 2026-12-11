import { z } from 'zod';
import { responsibilityOptions, fixedResponsibility } from './responsibilities.ts';

export const priorities = ['low', 'medium', 'high'] as const;
export const roles = ['student', 'teacher', 'staff', 'office'] as const;
export const categories = [
  ['dorm-electrical', 'Dormitory', 'Electrical & appliances', 'dorm-maintenance', true],
  ['dorm-water', 'Dormitory', 'Water & plumbing', 'dorm-maintenance', true],
  ['dorm-furniture', 'Dormitory', 'Furniture & room facilities', 'dorm-maintenance', true],
  ['dorm-internet', 'Dormitory', 'Internet & connectivity', 'it', true],
  ['dorm-cleanliness', 'Dormitory', 'Cleanliness & shared areas', 'dorm-management', true],
  ['dorm-other', 'Dormitory', 'Other', 'dorm-management', true],
  ['uni-classroom', 'University', 'Classroom & equipment', 'facilities', true],
  ['uni-it', 'University', 'IT & internet', 'it', false],
  ['uni-academic', 'University', 'Academic & teaching feedback', 'academic-office', false],
  ['uni-admin', 'University', 'Administration & student services', 'student-office', false],
  ['uni-facilities', 'University', 'Campus facilities & cleanliness', 'facilities', true],
  ['uni-other', 'University', 'Other', 'student-office', false],
] as const;
export const locations = [
  ['demo-dorm-a', 'Demo Dorm A', 'Dormitory'],
  ['demo-dorm-b', 'Demo Dorm B', 'Dormitory'],
  ['demo-learning', 'Demo Learning Building', 'University'],
  ['demo-campus', 'Demo Campus Shared Areas', 'University'],
] as const;
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const registrationFields = z.object({
  role: z.enum(roles),
  registrationId: text(1, 64).refine(value => !/[\s\p{Cc}]/u.test(value), 'Enter an ID without spaces or control characters.'),
  service: z.string().max(40).default(''),
  location: z.string().max(60).default(''),
});
function validateResponsibility(value: z.infer<typeof registrationFields>, ctx: z.RefinementCtx) {
  if (value.role === 'student') {
    if (value.service || value.location) ctx.addIssue({ code: 'custom', path: ['service'], message: 'Student accounts cannot select a responder responsibility.' });
    return;
  }
  const service = value.service || fixedResponsibility(value.role);
  const option = responsibilityOptions.find(option => option.service === service && option.role === value.role);
  if (!option) { ctx.addIssue({ code: 'custom', path: ['service'], message: 'Choose a responsibility allowed for your role.' }); return; }
  if (option.locationGroup) {
    if (!locations.some(location => location[0] === value.location && location[2] === option.locationGroup)) {
      ctx.addIssue({ code: 'custom', path: ['location'], message: 'Choose a building in your responsibility area.' });
    }
  } else if (value.location) ctx.addIssue({ code: 'custom', path: ['location'], message: 'This responsibility is campus-wide.' });
}
function normalizeResponsibility<T extends z.infer<typeof registrationFields>>(value: T) {
  return { ...value, service: value.service || fixedResponsibility(value.role) };
}
export const registrationDetailsInput = registrationFields.superRefine(validateResponsibility).transform(normalizeResponsibility);
export const registrationInput = registrationFields.extend({ email: z.email().max(254), password: z.string().min(8).max(128), displayName: text(1, 60) }).superRefine(validateResponsibility).transform(normalizeResponsibility);
export const issueInput = z.object({
  category: z.string(), location: z.string().default(''), title: text(3, 100), body: text(10, 1500),
  anonymous: z.boolean(), confidential: z.boolean(), priority: z.enum(priorities).default('medium'),
}).superRefine((value, ctx) => {
  const category = categories.find(c => c[0] === value.category);
  const location = locations.find(l => l[0] === value.location);
  if (!category) ctx.addIssue({ code: 'custom', path: ['category'], message: 'Choose a listed category.' });
  if (category && ((category[4] && !location) || (value.location && (!location || location[2] !== category[1])))) {
    ctx.addIssue({ code: 'custom', path: ['location'], message: 'Choose a location in the selected category group.' });
  }
});
export const announcementInput = z.object({
  priority: z.never().optional(),
  category: z.enum(['academic', 'service', 'administrative']), audience: z.enum(['all', ...roles]),
  title: text(3, 100), body: text(10, 1500),
});
export const transitionInput = z.object({
  id: z.uuid(), expected: z.enum(['open', 'in_progress', 'resolved']),
  next: z.enum(['in_progress', 'resolved', 'open', 'respond']), response: z.string().trim().max(1000).default(''),
});
export const postCardSchema = z.object({
  id: z.uuid(), type: z.enum(['issue', 'announcement']), title: z.string(), body: z.string(),
  category: z.string(), location: z.string().nullable(), authorLabel: z.string(), role: z.enum(roles),
  priority: z.enum(priorities).nullable().default(null),
  status: z.enum(['open', 'in_progress', 'resolved']).nullable(), moderation: z.enum(['pending', 'published', 'hidden']),
  visibility: z.enum(['public', 'confidential']), createdAt: z.string(), starCount: z.number().int().nonnegative(),
  viewerHasStar: z.boolean(), allowedActions: z.array(z.enum(['star', 'flag', 'respond', 'resolve', 'reopen', 'moderate', 'publish', 'edit', 'withdraw'])),
  categoryId:z.string().nullable().default(null),locationId:z.string().nullable().default(null),version:z.number().int().default(0),
  editedAt:z.string().nullable().default(null),withdrawn:z.boolean().default(false),
  image:z.object({src:z.string().regex(/^\/(?:images\/[^?#]+|api\/posts\/[0-9a-f-]+\/image)$/),width:z.number().int().positive(),height:z.number().int().positive(),alt:z.string()}).nullable().default(null),
  response: z.object({ body: z.string(), authorLabel: z.string(), role: z.enum(roles), createdAt: z.string() }).nullable(),
});
export type PostCard = z.infer<typeof postCardSchema>;
export const parsePostCard = (value: unknown): PostCard => postCardSchema.parse(value);
export const viewerSchema = z.object({ role: z.enum(roles), displayName: z.string(), approved: z.boolean(), reviewer: z.boolean(), registrationPending: z.boolean().default(false), responsibilities: z.array(z.object({ service: z.string(), location: z.string().nullable() })).optional() });
export type Viewer = z.infer<typeof viewerSchema>;
export const privateNotesSchema = z.object({
  flagReasons: z.array(z.string()),
  lastDecision: z.object({ action: z.enum(['keep','hide','publish']), reason: z.string() }).nullable(),
});
