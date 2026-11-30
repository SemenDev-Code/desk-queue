import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { assignees, isAssigneeId, isStatus, statusLabels, statuses } from './model';
import type { Ticket, TicketUpdate } from './model';
import { longDate, Priority, Select, StatusPill } from './ui';

export default function TicketPanel({ ticket, onDismiss, onSaved }: {
  ticket: Ticket;
  onDismiss: () => void;
  onSaved: (ticket: Ticket) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [update, setUpdate] = useState<TicketUpdate>({
    status: ticket.status,
    assigneeId: ticket.assigneeId,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const changed = update.status !== ticket.status || update.assigneeId !== ticket.assigneeId;

  useEffect(() => {
    const panel = dialog.current;
    if (panel && !panel.open) panel.showModal();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!changed || pending) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update),
      });
      if (!response.ok) throw new Error('Update failed.');
      const { ticket: saved } = await response.json() as { ticket: Ticket };
      onSaved(saved);
      dialog.current?.close();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return <dialog
    ref={dialog}
    className="ticket-panel"
    aria-labelledby="ticket-title"
    onClose={onDismiss}
    onCancel={(event) => { if (pending) event.preventDefault(); }}
  >
    <form className="ticket-form" onSubmit={save}>
      <header className="ticket-heading">
        <div className="eyebrow">{ticket.id} <span>·</span> {ticket.category}</div>
        <button className="icon-button close-panel" type="button" aria-label="Close case"
          disabled={pending} onClick={() => dialog.current?.close()}>
          <X size={21} />
        </button>
        <h2 id="ticket-title">{ticket.title}</h2>
        <p>{ticket.company}</p>
        <div className="ticket-meta">
          <StatusPill status={ticket.status} />
          <Priority value={ticket.priority} />
        </div>
      </header>
      <div className="ticket-body">
        <section aria-labelledby="description-heading">
          <h3 id="description-heading">Case description</h3>
          <p>{ticket.description}</p>
          <p className="ticket-date"><CalendarDays size={15} /> Updated <time dateTime={ticket.updatedAt}>{longDate(ticket.updatedAt)}</time></p>
        </section>
        <section className="routing" aria-labelledby="routing-heading">
          <h3 id="routing-heading">Routing</h3>
          <label className="panel-label">
            <span>Status</span>
            <Select value={update.status} disabled={pending} onChange={(event) => {
              const status = event.target.value;
              if (isStatus(status)) setUpdate({ ...update, status });
            }}>
              {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
            </Select>
          </label>
          <label className="panel-label">
            <span>Assignee</span>
            <Select value={update.assigneeId ?? ''} disabled={pending} onChange={(event) => {
              const id = event.target.value;
              if (isAssigneeId(id) || id === '') setUpdate({ ...update, assigneeId: id || null });
            }}>
              <option value="">Unassigned</option>
              {assignees.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </Select>
          </label>
        </section>
      </div>
      <footer className="ticket-actions">
        {error && <p className="save-error" role="alert">Changes could not be saved. Try again.</p>}
        <button className="secondary-button" type="button" onClick={() => dialog.current?.close()} disabled={pending}>Cancel</button>
        <button className="primary-button" type="submit" disabled={!changed || pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
      </footer>
    </form>
  </dialog>;
}
