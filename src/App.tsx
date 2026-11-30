import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Check, CircleAlert, CircleCheck, CircleDot, Clock3, FlaskConical, Inbox,
  Link2, LoaderCircle, Search, SearchX, UserRound, X,
} from 'lucide-react';
import { assignees, isAssigneeId, isStatus, statuses, statusLabels } from './model';
import type { Status, Ticket } from './model';
import { defaultFilters, filterTickets, readFilters, writeFilters } from './view';
import type { Filters } from './view';
import { Assignee, longDate, Priority, Select, shortDate, StatusPill } from './ui';
import TicketPanel from './TicketPanel';

const statusIcons = { open: CircleDot, 'in-progress': Clock3, resolved: CircleCheck };

function CaseTable({ tickets, onOpen }: {
  tickets: Ticket[];
  onOpen: (ticket: Ticket) => void;
}) {
  return <table className="case-table" aria-label="Support cases" role="table">
    <thead role="rowgroup">
      <tr role="row">
        <th scope="col" role="columnheader">Case</th>
        <th scope="col" role="columnheader">Priority</th>
        <th scope="col" role="columnheader">Status</th>
        <th scope="col" role="columnheader">Assignee</th>
        <th scope="col" role="columnheader">Updated</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      {tickets.map((ticket) => <tr key={ticket.id} role="row">
        <td className="case-cell" role="cell">
          <button className="case-button" type="button" onClick={() => onOpen(ticket)}>
            <span className="case-title">{ticket.title}<ArrowUpRight size={14} aria-hidden="true" /></span>
            <span className="case-note"><span>{ticket.id}</span><span aria-hidden="true">·</span>{ticket.company}</span>
          </button>
        </td>
        <td className="priority-cell" role="cell"><Priority value={ticket.priority} /></td>
        <td className="status-cell" role="cell"><StatusPill status={ticket.status} /></td>
        <td className="assignee-cell" role="cell"><Assignee id={ticket.assigneeId} /></td>
        <td className="date-cell" role="cell"><time dateTime={ticket.updatedAt} title={longDate(ticket.updatedAt)}>{shortDate(ticket.updatedAt)}</time></td>
      </tr>)}
    </tbody>
  </table>;
}

export default function App() {
  const [filters, setFilters] = useState(() => readFilters(window.location.search));
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [linkState, setLinkState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    function restoreFilters() {
      setFilters(readFilters(window.location.search));
      setLinkState('idle');
    }
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/tickets', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load cases.');
        const data = await response.json() as { tickets: Ticket[] };
        if (!controller.signal.aborted) setTickets(data.tickets);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function updateFilters(next: Filters, replace = false) {
    const search = writeFilters(next);
    if (search !== window.location.search) {
      const url = `${window.location.pathname}${search}`;
      if (replace) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    }
    setFilters(next);
    setLinkState('idle');
  }

  function retry() {
    setLoadError(false);
    setAttempt((previous) => previous + 1);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkState('copied');
    } catch {
      setLinkState('manual');
    }
  }

  function applySavedTicket(ticket: Ticket) {
    setTickets((current) => current?.map((item) => item.id === ticket.id ? ticket : item)
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) || b.id.localeCompare(a.id)) ?? null);
    setNotice(`${ticket.id} updated.`);
  }

  const visibleTickets = filterTickets(tickets ?? [], filters);
  const counts = (tickets ?? []).reduce<Record<Status, number>>((result, ticket) => {
    result[ticket.status] += 1;
    return result;
  }, { open: 0, 'in-progress': 0, resolved: 0 });
  const unassignedCount = tickets?.filter(({ assigneeId }) => !assigneeId).length;
  const isUnassigned = filters.assignee === 'unassigned';

  return <div className="app-layout">
    <a className="skip-link" href="#main">Skip to queue</a>
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true"><Inbox size={24} strokeWidth={2.15} /></span>
        <div><span className="brand-name">Desk Queue</span><span className="brand-caption">Support workspace</span></div>
      </div>
      <nav aria-label="Queue views" className="navigation">
        <div className="nav-heading">Views</div>
        <button className="nav-item" type="button" aria-current={!isUnassigned ? 'page' : undefined}
          onClick={() => updateFilters(defaultFilters)}>
          <Inbox size={17} /> <span>All cases</span><span className="nav-count">{tickets?.length}</span>
        </button>
        <button className="nav-item" type="button" aria-current={isUnassigned ? 'page' : undefined}
          onClick={() => updateFilters({ ...defaultFilters, assignee: 'unassigned' })}>
          <UserRound size={17} /> <span>Unassigned</span><span className="nav-count">{unassignedCount}</span>
        </button>
      </nav>
      <div className="workspace-note"><FlaskConical size={18} /><div>Demo workspace<small>Synthetic cases</small></div></div>
    </aside>

    <main id="main" className="main-content">
      <header className="page-heading">
        <div>
          <h1>Support queue</h1>
          <p>Find, assign, and resolve incoming support cases.</p>
        </div>
        <button type="button" className="secondary-button share-button" onClick={copyLink}>
          {linkState === 'copied' ? <Check size={17} /> : <Link2 size={17} />}
          {linkState === 'copied' ? 'Link copied' : 'Copy view link'}
        </button>
        {linkState === 'manual' && <label className="manual-link">
          <span>Copy this view’s URL</span>
          <input readOnly value={window.location.href} onFocus={(event) => event.target.select()} />
        </label>}
        <span className="sr-only" role="status">{linkState === 'copied' ? 'View link copied.' : ''}</span>
      </header>

      <section className="summary" aria-label="Cases by status">
        {statuses.map((status) => {
          const Icon = statusIcons[status];
          return <button key={status} type="button" className={`summary-card summary-${status}`}
            aria-pressed={filters.status === status} onClick={() => updateFilters({
              ...filters, status: filters.status === status ? 'all' : status,
            })}>
            <span className="summary-icon"><Icon size={19} /></span>
            <span className="summary-label">{statusLabels[status]}</span>
            <strong>{tickets ? counts[status] : '–'}</strong>
          </button>;
        })}
      </section>

      <section className="queue" aria-labelledby="queue-heading">
        <div className="queue-header">
          <div className="queue-heading">
            <h2 id="queue-heading">Cases</h2>
            {tickets && <span className="result-count" role="status">
              {visibleTickets.length} of {tickets.length} cases
            </span>}
          </div>
          <div className="filters">
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <input type="search" aria-label="Search cases" value={filters.query} maxLength={120}
                placeholder="Search by title, ID, or organization"
                onChange={(event) => updateFilters({ ...filters, query: event.target.value }, true)} />
              {filters.query && <button className="icon-button clear-search" type="button" aria-label="Clear search"
                onClick={() => updateFilters({ ...filters, query: '' }, true)}><X size={15} /></button>}
            </div>
            <Select aria-label="Filter by status" value={filters.status} onChange={(event) => {
              const status = event.target.value;
              if (status === 'all' || isStatus(status)) updateFilters({ ...filters, status });
            }}>
              <option value="all">All statuses</option>
              {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
            </Select>
            <Select aria-label="Filter by assignee" value={filters.assignee} onChange={(event) => {
              const assignee = event.target.value;
              if (assignee === 'all' || assignee === 'unassigned' || isAssigneeId(assignee)) {
                updateFilters({ ...filters, assignee });
              }
            }}>
              <option value="all">All assignees</option>
              <option value="unassigned">Unassigned</option>
              {assignees.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </Select>
          </div>
        </div>

        {loadError ? <div className="queue-state" role="alert">
          <CircleAlert size={23} /><h3>Couldn’t load the queue</h3>
          <p>Check that the local server is running, then try again.</p>
          <button className="secondary-button" type="button" onClick={retry}>Try again</button>
        </div> : !tickets ? <div className="queue-state" role="status">
          <LoaderCircle className="spin" size={23} /><p>Loading cases…</p>
        </div> : visibleTickets.length === 0 ? <div className="queue-state">
          <SearchX size={23} /><h3>No cases match</h3>
          <p>Try a different search or clear the filters to see all cases.</p>
          <button className="secondary-button" type="button" onClick={() => updateFilters(defaultFilters)}>Clear filters</button>
        </div> : <CaseTable tickets={visibleTickets} onOpen={(ticket) => {
          setNotice('');
          setSelected(ticket);
        }} />}
      </section>
    </main>
    {selected && <TicketPanel ticket={selected} onSaved={applySavedTicket} onDismiss={() => setSelected(null)} />}
    <div className={notice ? 'toast' : 'sr-only'} role="status">{notice && <><Check size={17} />{notice}</>}</div>
  </div>;
}
