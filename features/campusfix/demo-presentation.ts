import type { PostCard } from './contracts';

const directory = '/images/sample_profiles_and_issue_images/';
const portraits: Record<string, string> = {
  'student:Student A': 'student_male_profile.jpg',
  'student:Student B': 'student_female_profile.jpg',
  'teacher:Teacher': 'teacher_male_profile.jpg',
  'staff:Dorm A Maintenance': 'staff_profile.jpg',
  'staff:Dorm B Maintenance': 'staff_profile.jpg',
  'office:University Office': 'university_profile.png',
};

export function demoAvatar(name: string, role?: string): string | null {
  if (name.startsWith('Anonymous')) return directory + 'anonymous_profile.jpg';
  const filename = portraits[`${role}:${name}`];
  return filename ? directory + filename : null;
}

export function demoIssueImage(id: string, image: PostCard['image']): PostCard['image'] {
  if (!image) return null;
  if (id === '6772cfbf-3f31-4eff-995f-7b91e62205b1' && image.src === '/images/Empty_Classroom_with_Glitching_Projection.png') {
    return { src: '/images/demo-final-projector.jpg', width: 1280, height: 960, alt: 'Illustrative demo photo of a classroom projector displaying a broad purple band across the screen' };
  }
  if (id === '772e9bbd-1b15-4d16-a8c7-5b047fd5a942' && image.src === '/images/ChatGPT_Image_Dec_11_2026_12_46_57_PM.png') {
    return { src: '/images/demo-final-aircon.jpg', width: 1280, height: 960, alt: 'Illustrative demo photo of water dripping from a wall-mounted air conditioner beside a window' };
  }
  return image;
}
