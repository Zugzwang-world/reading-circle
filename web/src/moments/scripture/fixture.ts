// Test data, used only until the book's own file is on the shelf.
import type { Book } from '../../engine/types'

export const testBook: Book = {
  id: 'test-verse', title: 'Test verse', author: 'Test', translator: 'K. T. Telang', year: '1882', kind: 'scripture', language: 'en-IN',
  blurb: '', hook: '', names: [], credit: { text: 'Test', source: 'Test', url: 'https://example.org', licence: 'Public domain' },
  sections: [{
    id: 's1', number: 1, title: 'Test', minutes: 1,
    paragraphs: [{ id: 'p1', lines: [{ id: 'p1.l1', text: 'Your business is with action alone; not by any means with fruit. Let not the fruit of action be your motive to action. Let not your attachment be fixed on inaction.' }] }],
    moment: {
      verse: {
        ref: '2.47',
        original: ['कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।', 'मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥'],
        phrases: [
          { id: 'a', text: 'Your business is' }, { id: 'b', text: 'with action alone;' }, { id: 'c', text: 'not by any means with fruit.' },
          { id: 'd', text: 'Let not the fruit of action' }, { id: 'e', text: 'be your motive to action.' },
          { id: 'f', text: 'Let not your attachment' }, { id: 'g', text: 'be fixed on inaction.' },
        ],
        lineIds: ['p1.l1'], ask: 'Which words here speak to you today?',
      },
      views: [
        { id: 't1', who: 'TEST READER', when: '1900', sortYear: 1900, form: 'summary', leansOn: ['c', 'd'], text: 'Test data. This is not a real reader and will not be in the app.', source: { name: 'Test source', url: 'https://example.org' } },
      ],
    },
  }],
}
