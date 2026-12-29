/** Токен веб-сеанса. Есть только вне Telegram: там авторизует initData. */
const KEY = 'web-session';

export function getWebToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setWebToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch {
    // приватный режим браузера: сеанс не переживёт перезагрузку
  }
}
