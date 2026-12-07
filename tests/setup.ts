import '@testing-library/jest-dom/vitest';

beforeEach(() => {
  if (typeof window === 'undefined') return;
  Object.defineProperty(window.navigator, 'languages', { configurable: true, value: ['fr-CA'] });
});
