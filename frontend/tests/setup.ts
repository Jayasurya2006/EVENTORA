import '@testing-library/jest-dom';

// jsdom does not implement these; components call them.
window.scrollTo = jest.fn() as unknown as typeof window.scrollTo;
window.print = jest.fn();
class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver = RO;
