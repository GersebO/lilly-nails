import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3031/api/v1'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
}))

vi.mock('@/utils/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  registerAuthHandlers: vi.fn(),
  refreshAccessToken: vi.fn(),
}))
