// ── Dummy Authentication ──
import { users } from './users'
import type { User } from './types'

export interface AuthSession {
  token: string
  user: User
  expiresAt: string
}

const SESSION_KEY = 'hris_session'

const credentials: Record<string, { password: string }> = {
  admin:         { password: 'admin123' },
  'hr.director': { password: 'hr123' },
  'eng.manager': { password: 'manager123' },
  'john.doe':    { password: 'employee123' },
  'jane.smith':  { password: 'employee123' },
  'bob.wilson':  { password: 'manager123' },
  'alice.chen':  { password: 'employee123' },
  'mike.brown':  { password: 'manager123' },
  'tom.lee':     { password: 'hr123' },
}

export function login(username: string, password: string): AuthSession | null {
  const cred = credentials[username]
  if (!cred || cred.password !== password) return null

  const user = users.find((u) => u.username === username)
  if (!user || user.status !== 'Active') return null

  const session: AuthSession = {
    token: `dummy-token-${user.id}-${Date.now()}`,
    user: { ...user },
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function logout(): void {
  sessionStorage.removeItem(SESSION_KEY)
}

export function getSession(): AuthSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    const session: AuthSession = JSON.parse(raw)
    if (new Date(session.expiresAt) < new Date()) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function getCurrentUser(): User | null {
  return getSession()?.user ?? null
}

export function isAuthenticated(): boolean {
  return getSession() !== null
}

/** Nav items visible per role */
const roleNavAccess: Record<User['role'], string[]> = {
  admin:    ['dashboard','employee','organization','leave','attendance','documents','payroll','reports','administration','audit'],
  hr:       ['dashboard','employee','organization','leave','attendance','documents','payroll','reports','audit'],
  manager:  ['dashboard','employee','organization','leave','attendance','documents'],
  employee: ['dashboard','leave','attendance','documents','payroll'],
}

export function getAllowedNavIds(role: User['role']): string[] {
  return roleNavAccess[role] ?? []
}
