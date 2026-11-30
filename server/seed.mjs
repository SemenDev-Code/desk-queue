// Each case and organization in the demo is fictional.
export const cases = [
  [
    'DQ-1084', 'Scheduled reports stopped arriving', 'Northstar Studio', 'Reporting',
    'The weekly usage report did not arrive on Monday. The schedule still shows as enabled, and a manual send reached the inbox. Check whether the scheduled run picked up the current recipient list.',
    'open', 'high', null, '2026-11-26T16:20:00Z',
  ],
  [
    'DQ-1083', 'Invite link expires before first login', 'Cedar & Co.', 'Access',
    'Two invited teammates get an expired-link message on the first click. A newly generated invite has the same result. The affected team accepts invitations from a managed email client.',
    'in-progress', 'high', 'mina', '2026-11-26T14:10:00Z',
  ],
  [
    'DQ-1082', 'CSV export skips archived entries', 'Fieldnote Labs', 'Data export',
    'An export generated with the archive filter enabled contains active records only. The workspace still shows the archived records. Confirm whether the exporter accepts the same filter as the list.',
    'open', 'normal', 'jules', '2026-11-26T11:35:00Z',
  ],
  [
    'DQ-1081', 'Duplicate line item on November invoice', 'Orbit Supply', 'Billing',
    'The invoice preview lists the same add-on twice after a seat change. The workspace shows a single subscription. The preview has been corrected and the finance contact verified the new total.',
    'resolved', 'normal', 'alex', '2026-11-25T17:45:00Z',
  ],
  [
    'DQ-1080', 'Workspace timezone resets to UTC', 'Fern Collective', 'Settings',
    'A workspace owner selected a local timezone and saved settings successfully. After opening the settings page again, the timezone displayed as UTC. The report schedule has not been edited.',
    'in-progress', 'normal', 'alex', '2026-11-25T15:10:00Z',
  ],
  [
    'DQ-1079', 'Webhook retries after a successful response', 'Parcel Works', 'Integrations',
    'The workspace test endpoint returns a successful response but receives the same event again several seconds later. The sample delivery IDs are identical across attempts.',
    'open', 'high', null, '2026-11-25T12:25:00Z',
  ],
  [
    'DQ-1078', 'Update the billing contact', 'Lattice Press', 'Billing',
    'The previous finance contact has left the team. The workspace owner confirmed the replacement contact and verified that the next billing notice goes to the updated address.',
    'resolved', 'low', 'mina', '2026-11-24T16:20:00Z',
  ],
  [
    'DQ-1077', 'Saved view missing from sidebar', 'Papertrail Goods', 'Views',
    'A saved view opens from its direct link but is missing from the sidebar after switching workspaces. Check whether the sidebar restores pinned views after the workspace changes.',
    'open', 'normal', null, '2026-11-24T13:50:00Z',
  ],
  [
    'DQ-1076', 'Search does not find accented titles', 'Daybreak Design', 'Search',
    'A few entries are only returned when the exact accented spelling is used. The team expected a plain-letter search to return the same titles. Review normalization for the searchable text fields.',
    'in-progress', 'normal', 'jules', '2026-11-23T15:44:00Z',
  ],
  [
    'DQ-1075', 'Confirm export retention period', 'Harbor Assembly', 'Data export',
    'The workspace owner asked how long generated export links remain available. They confirmed the retention window is sufficient for their monthly reporting routine.',
    'resolved', 'low', 'alex', '2026-11-23T09:15:00Z',
  ],
];
