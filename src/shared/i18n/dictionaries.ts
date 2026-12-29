import type { LocaleCode } from '@/shared/i18n/types';
import * as common from '@/shared/i18n/common';
import * as errors from '@/shared/i18n/errors';
import * as admin from '@/features/admin/locales/admin';
import * as adminOps from '@/features/admin/locales/adminOps';
import * as broadcast from '@/features/broadcast/locales/broadcast';
import * as account from '@/features/account/locales/account';
import * as alerts from '@/features/alerts/locales/alerts';
import * as archive from '@/features/archive/locales/archive';
import * as chats from '@/features/chats/locales/chats';
import * as commands from '@/features/commands/locales/commands';
import * as home from '@/features/home/locales/home';
import * as linkscan from '@/features/linkscan/locales/linkscan';
import * as ping from '@/features/ping/locales/ping';
import * as settings from '@/features/settings/locales/settings';
import * as userbot from '@/features/userbot/locales/userbot';
import * as billing from '@/features/billing/locales/billing';
import * as watch from '@/features/watch/locales/watch';
import * as privacy from '@/features/privacy/locales/privacy';
import * as setup from '@/features/onboarding/locales/onboarding';
import * as web from '@/features/webLogin/locales/webLogin';

// Явный реестр вместо import.meta.glob: типы ключей выводятся из RU-словарей,
// а EN/UK каждого файла объявлены как Record<keyof typeof RU, string> —
// пропущенный или лишний ключ в любом языке ломает `tsc`.
const ru = {
  ...common.RU,
  ...errors.RU,
  ...account.RU,
  ...admin.RU,
  ...adminOps.RU,
  ...broadcast.RU,
  ...alerts.RU,
  ...archive.RU,
  ...chats.RU,
  ...commands.RU,
  ...home.RU,
  ...linkscan.RU,
  ...ping.RU,
  ...settings.RU,
  ...userbot.RU,
  ...billing.RU,
  ...watch.RU,
  ...web.RU,
  ...setup.RU,
  ...privacy.RU,
};

export type TranslationKey = keyof typeof ru;

/** Ключи, которые собираются из данных сервера (права бизнес-бота). */
export type TranslateKey = TranslationKey | `rights.${string}`;

type Dict = Record<TranslationKey, string>;

export const TRANSLATIONS: Record<LocaleCode, Dict> = {
  ru,
  en: {
    ...common.EN,
    ...errors.EN,
    ...account.EN,
    ...admin.EN,
    ...adminOps.EN,
    ...broadcast.EN,
    ...alerts.EN,
    ...archive.EN,
    ...chats.EN,
    ...commands.EN,
    ...home.EN,
    ...linkscan.EN,
    ...ping.EN,
    ...settings.EN,
    ...userbot.EN,
    ...billing.EN,
    ...watch.EN,
    ...web.EN,
    ...setup.EN,
    ...privacy.EN,
  },
  uk: {
    ...common.UK,
    ...errors.UK,
    ...account.UK,
    ...admin.UK,
    ...adminOps.UK,
    ...broadcast.UK,
    ...alerts.UK,
    ...archive.UK,
    ...chats.UK,
    ...commands.UK,
    ...home.UK,
    ...linkscan.UK,
    ...ping.UK,
    ...settings.UK,
    ...userbot.UK,
    ...billing.UK,
    ...watch.UK,
    ...web.UK,
    ...setup.UK,
    ...privacy.UK,
  },
};
