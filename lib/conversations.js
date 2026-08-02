/* Initial seed for the Messages page — same shape as the original
   CONVERSATIONS array from js/messages.js. */
export const INITIAL_CONVERSATIONS = [
  {
    id: 'sr',
    initials: 'SR',
    name: 'Sophea Rith',
    book: 'Intro to Algorithms',
    preview: 'Would you take $16?',
    avStyle: {},
    unread: 1,
    messages: [
      { from: 'them', text: 'Hi! Is the condition really good? Any damage to the spine?', time: '10:32 AM' },
      { from: 'me', text: 'Spine is totally fine! No cracks. A few light pencil marks in ch.3 but nothing major.', time: '10:35 AM' },
      { from: 'them', text: 'Great, would you take $16?', time: '10:36 AM' }
    ]
  },
  {
    id: 'dk',
    initials: 'DK',
    name: 'Dara Keo',
    book: 'Sapiens',
    preview: 'Is this still available?',
    avStyle: { background: '#E1F5EE', color: 'var(--green)' },
    unread: 1,
    messages: [
      { from: 'them', text: 'Is this still available?', time: 'Yesterday' }
    ]
  },
  {
    id: 'bm',
    initials: 'BM',
    name: 'Bopha Meas',
    book: 'The Great Gatsby',
    preview: 'Thank you! Got it 😊',
    avStyle: { background: 'var(--gold-light)', color: 'var(--gold)' },
    unread: 0,
    messages: [
      { from: 'me', text: 'Left it at the front desk for you, let me know once you grab it!', time: 'Mon' },
      { from: 'them', text: 'Thank you! Got it 😊', time: 'Mon' }
    ]
  }
];
