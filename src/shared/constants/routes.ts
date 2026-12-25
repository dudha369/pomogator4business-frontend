export const ROUTES = {
  home: '/',
  commands: '/commands',
  archive: '/archive',
  archiveChats: '/archive/chats',
  chats: '/chats',
  settings: '/settings',
  account: '/account',
  alerts: '/alerts',
  linkscan: '/linkscan',
  userbot: '/userbot',
  watch: '/watch',
  plan: '/plan',
  admin: '/admin',
} as const;

export const ROOT_PATHS: readonly string[] = [
  ROUTES.home,
  ROUTES.commands,
  ROUTES.archive,
  ROUTES.account,
];
