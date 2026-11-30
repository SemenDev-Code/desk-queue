import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterTickets, readFilters, writeFilters } from '../src/view.ts';

test('a shared view restores and combines the search, status and assignee filters', () => {
  const filters = readFilters('?q=reports&status=open&assignee=unassigned');
  const tickets = [
    { id: 'DQ-1001', title: 'Reports late', company: 'North Cove', status: 'open', assigneeId: null },
    { id: 'DQ-1002', title: 'Reports missing', company: 'North Cove', status: 'open', assigneeId: 'alex' },
    { id: 'DQ-1003', title: 'Reports missing', company: 'North Cove', status: 'resolved', assigneeId: null },
    { id: 'DQ-1004', title: 'Login missing', company: 'North Cove', status: 'open', assigneeId: null },
  ];
  assert.deepEqual(filterTickets(tickets, filters).map(({ id }) => id), ['DQ-1001']);
  assert.equal(writeFilters(filters), '?q=reports&status=open&assignee=unassigned');
});

test('default URL filters find matches using a case ID or company name', () => {
  const ticket = { id: 'DQ-1001', title: 'Reports late', company: 'North Cove', status: 'open', assigneeId: null };
  assert.deepEqual(filterTickets([ticket], readFilters('?q=dq-1001&status=invalid')), [ticket]);
  assert.deepEqual(filterTickets([ticket], readFilters('?q=north+COVE')), [ticket]);
  assert.equal(writeFilters(readFilters('')), '');
});
