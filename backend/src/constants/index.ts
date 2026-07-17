export const ROLES = {
  USER: 'USER',
  OFFICER: 'OFFICER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];

export const COMPLAINT_STATUS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  AI_PROCESSED: 'AI Processed',
  ASSIGNED: 'Assigned',
  UNDER_REVIEW: 'Under Review',
  INVESTIGATION: 'Investigation',
  PENDING_ADMIN_REVIEW: 'Pending Admin Review',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
} as const;

export type ComplaintStatus = typeof COMPLAINT_STATUS[keyof typeof COMPLAINT_STATUS];

export const COMPLAINT_CATEGORIES = [
  'Women Safety',
  'Cyber Crime',
  'Theft',
  'Fraud',
  'Traffic',
  'Property Dispute',
  'Missing Person',
  'Corruption',
  'Domestic Violence',
  'Public Disturbance',
  'Drug Related',
  'Child Protection',
  'Others',
] as const;

export type ComplaintCategory = typeof COMPLAINT_CATEGORIES[number];

export const COMPLAINT_PRIORITIES = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
} as const;

export type ComplaintPriority = typeof COMPLAINT_PRIORITIES[keyof typeof COMPLAINT_PRIORITIES];

export const ROUTING_TARGETS = {
  SHO: 'SHO',
  CIRCLE_OFFICER: 'Circle Officer',
  CYBER_CELL: 'Cyber Cell',
  WOMEN_HELP_DESK: 'Women Help Desk',
  ANTI_CORRUPTION_UNIT: 'Anti-Corruption Unit',
  DISTRICT_SSP_OFFICE: 'District SSP Office',
} as const;

export type RoutingTarget = typeof ROUTING_TARGETS[keyof typeof ROUTING_TARGETS];

export const DEFAULT_LIMITS = {
  UPLOAD_LIMIT: 5,
  SEARCH_LIMIT: 10,
} as const;
