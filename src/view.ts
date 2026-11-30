import { isAssigneeId, isStatus } from './model.ts';
import type { AssigneeId, Status, Ticket } from './model.ts';

export interface Filters {
  query: string;
  status: Status | 'all';
  assignee: AssigneeId | 'unassigned' | 'all';
}

export const defaultFilters: Filters = { query: '', status: 'all', assignee: 'all' };

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const status = params.get('status');
  const assignee = params.get('assignee');
  return {
    query: (params.get('q') ?? '').slice(0, 120),
    status: isStatus(status) ? status : 'all',
    assignee: assignee === 'unassigned' || isAssigneeId(assignee) ? assignee : 'all',
  };
}

export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.assignee !== 'all') params.set('assignee', filters.assignee);
  const search = params.toString();
  return search ? `?${search}` : '';
}

type SearchableTicket = Pick<Ticket, 'id' | 'title' | 'company' | 'status' | 'assigneeId'>;

export function filterTickets<T extends SearchableTicket>(tickets: T[], filters: Filters): T[] {
  const query = filters.query.trim().toLowerCase();
  return tickets.filter((ticket) => {
    const matchesStatus = filters.status === 'all' || filters.status === ticket.status;
    const matchesAssignee = filters.assignee === 'all' ||
      filters.assignee === (ticket.assigneeId ?? 'unassigned');
    const matchesQuery = !query ||
      [ticket.id, ticket.title, ticket.company].some((field) => field.toLowerCase().includes(query));
    return matchesStatus && matchesAssignee && matchesQuery;
  });
}
