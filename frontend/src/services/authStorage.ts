const ACCESS_TOKEN_KEY = 'aln_access_token';
const REFRESH_TOKEN_KEY = 'aln_refresh_token';
const USER_KEY = 'aln_current_user';

export interface AuthUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: 'admin' | 'mentor' | 'participant';
  full_name?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export function getStoredTokens(): AuthTokens | null {
  const access = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  const refresh = sessionStorage.getItem(REFRESH_TOKEN_KEY);
  if (!access || !refresh) {
    return null;
  }
  return { access, refresh };
}

export function setStoredTokens(tokens: AuthTokens): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
}

export function clearStoredTokens(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function setStoredUser(user: AuthUser): void {
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser(): AuthUser | null {
  const raw = sessionStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}
