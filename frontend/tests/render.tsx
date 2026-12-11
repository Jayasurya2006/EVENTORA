import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '../src/context/AuthContext';
import type { User } from '../src/types/auth.types';

export function makeAuth(
  user: User | null,
  over: Partial<AuthContextValue> = {},
): AuthContextValue {
  return {
    user,
    status: user ? 'authenticated' : 'anonymous',
    isAdmin: user?.role === 'ADMIN',
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    ...over,
  };
}

function Where() {
  const l = useLocation();
  return <div data-testid="location">{l.pathname + l.search}</div>;
}

interface Opts {
  route?: string;
  path?: string;
  auth?: AuthContextValue;
}

/** Renders a page with real routing + a real (isolated) TanStack Query client; auth is injected. */
export function renderPage(
  ui: ReactElement,
  { route = '/', path = '*', auth = makeAuth(null) }: Opts = {},
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path={path} element={ui} />
            <Route path="*" element={<span>elsewhere</span>} />
          </Routes>
          <Where />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}
