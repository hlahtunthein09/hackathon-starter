// Synthetic local fixture for component development only. Never used as a live feed fallback.
import type { PostCard } from './contracts';
export const syntheticIssue: PostCard = {
  id: '11111111-1111-4111-8111-111111111111', type: 'issue', title: 'Synthetic lounge fan needs repair',
  body: 'Demo fixture only: the shared lounge fan does not start.', category: 'Electrical & appliances', location: 'Demo Dorm A',
  authorLabel: 'Anonymous student', role: 'student', priority: 'medium', status: 'open', moderation: 'published', visibility: 'public',
  createdAt: '2026-12-11T04:00:00Z', starCount: 0, viewerHasStar: false, allowedActions: [], response: null,
  categoryId:'dorm-electrical',locationId:'demo-dorm-a',version:0,editedAt:null,withdrawn:false,image:null,
};
