import { ArrowDown, ArrowUp, ChevronDown, Minus } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';
import { assignees, statusLabels } from './model';
import type { AssigneeId, Status, Ticket } from './model';

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const longDateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function shortDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function longDate(date: string) {
  return longDateFormat.format(new Date(date));
}

export function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill status-${status}`}>
    <span className="status-dot" aria-hidden="true" />{statusLabels[status]}
  </span>;
}

const priorityDetails = {
  high: { label: 'High', Icon: ArrowUp },
  normal: { label: 'Normal', Icon: Minus },
  low: { label: 'Low', Icon: ArrowDown },
};

export function Priority({ value }: { value: Ticket['priority'] }) {
  const { label, Icon } = priorityDetails[value];
  return <span className={`priority priority-${value}`}><Icon size={15} />{label}</span>;
}

export function Assignee({ id }: { id: AssigneeId | null }) {
  const person = assignees.find((assignee) => assignee.id === id);
  if (!person) return <span className="assignee unassigned">Unassigned</span>;

  return <span className="assignee">
    <span className={`avatar avatar-${person.id}`} aria-hidden="true">{person.initials}</span>
    {person.name}
  </span>;
}

export function Select({ children, ...props }: ComponentPropsWithoutRef<'select'>) {
  return <span className="select">
    <select {...props}>{children}</select>
    <ChevronDown size={15} aria-hidden="true" />
  </span>;
}
