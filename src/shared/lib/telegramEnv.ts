import { getInitDataRaw } from '@/shared/api/request';
import { getWebToken } from '@/shared/api/webSession';

/** Есть чем авторизоваться: initData или веб-сеанс. */
export function isInTelegram(ready: boolean): boolean {
  if (!ready) return true;
  return !!getInitDataRaw() || !!getWebToken();
}
