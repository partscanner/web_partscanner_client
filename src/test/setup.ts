// Test setup for Vitest
import '@testing-library/jest-dom';
import { vi, beforeAll, afterAll } from 'vitest';

// Mock window.open for navigation tests
Object.defineProperty(window, 'open', {
  writable: true,
  value: vi.fn()
});

// Mock fetch globally
global.fetch = vi.fn();

// Mock console methods to avoid spam in tests
const originalConsole = { ...console };
beforeAll(() => {
  console.warn = vi.fn();
  console.error = vi.fn();
});

afterAll(() => {
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;
});
