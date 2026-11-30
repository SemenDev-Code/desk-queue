export const statuses = ['open', 'in-progress', 'resolved'] as const;
export type Status = (typeof statuses)[number];

export const statusLabels: Record<Status, string> = {
  open: 'Open',
  'in-progress': 'In progress',
  resolved: 'Resolved',
};

export const assignees = [
  { id: 'alex', name: 'Alex Reed', initials: 'AR' },
  { id: 'mina', name: 'Mina Shah', initials: 'MS' },
  { id: 'jules', name: 'Jules Park', initials: 'JP' },
] as const;

export type AssigneeId = (typeof assignees)[number]['id'];

export interface Ticket {
  id: string;
  title: string;
  company: string;
  category: string;
  description: string;
  status: Status;
  priority: 'high' | 'normal' | 'low';
  assigneeId: AssigneeId | null;
  updatedAt: string;
}

export type TicketUpdate = Pick<Ticket, 'status' | 'assigneeId'>;

export function isStatus(value: unknown): value is Status {
  return statuses.some((status) => status === value);
}

export function isAssigneeId(value: unknown): value is AssigneeId {
  return assignees.some(({ id }) => id === value);
}
