export interface Passage {
  id: string;
  title: string;
  category: string;
  text: string;
}

export const PASSAGES: Passage[] = [
  {
    id: 'craft-of-typing',
    title: 'The Craft of Typing',
    category: 'Focus & Flow',
    text: 'Touch typing is less about moving fast and more about moving smoothly. When your fingers stay anchored near the home row, every reach becomes predictable and calm. Over time, whole words begin to feel like single motions rather than separate letters, and your attention shifts entirely from the keyboard to the ideas taking shape on screen.',
  },
  {
    id: 'quiet-morning',
    title: 'A Quiet Morning',
    category: 'Narrative',
    text: 'Before the city wakes, the street below is unusually still. Steam rises from a ceramic mug beside the window while pale light traces the edges of nearby rooftops. In these early hours there is no rush to answer messages or chase deadlines, only space to think clearly, read a few pages, and begin the day with intention.',
  },
  {
    id: 'building-software',
    title: 'Small Systems',
    category: 'Technology',
    text: 'Good software often starts with a small, well-understood core that does one job reliably. Instead of adding complexity early, patient builders test assumptions, keep interfaces clear, and refine the details people touch every day. Simplicity is rarely accidental; it is the result of removing what gets in the way.',
  },
  {
    id: 'numbers-and-symbols',
    title: 'Precision & Punctuation',
    category: 'Mixed Symbols',
    text: 'On March 14, 2026, the lab logged 48 test runs at 99.4% accuracy! Each batch - labeled #101 through #148 - verified latency under 12ms, even during peak load. "Consistency matters more than raw bursts," noted Elena (Lead Engineer, Systems Group), checking the final 24-hour report.',
  },
];
