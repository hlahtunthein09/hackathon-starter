export const responsibilityOptions = [
  { service: 'academic-office', label: 'Academic support', role: 'teacher', locationGroup: null },
  { service: 'student-office', label: 'Student Affairs', role: 'office', locationGroup: null },
  { service: 'dorm-maintenance', label: 'Dormitory maintenance', role: 'staff', locationGroup: 'Dormitory' },
  { service: 'dorm-management', label: 'Dormitory management', role: 'staff', locationGroup: 'Dormitory' },
  { service: 'it', label: 'IT support', role: 'staff', locationGroup: null },
  { service: 'facilities', label: 'Campus facilities', role: 'staff', locationGroup: 'University' },
] as const;

export function fixedResponsibility(role: string) {
  return role === 'teacher' ? 'academic-office' : role === 'office' ? 'student-office' : '';
}

export function responsibilityLabel(service: string) {
  return responsibilityOptions.find(option => option.service === service)?.label ?? service;
}
