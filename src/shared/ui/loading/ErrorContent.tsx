import { type ElementType, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  Copy,
  FileCheck,
  Gauge,
  Hourglass,
  KeyRound,
  Lock,
  PowerOff,
  RefreshCw,
  SearchX,
  ServerOff,
  ShieldAlert,
  Snowflake,
  Timer,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { useTheme } from '@/shared/context/ThemeContext';
import { useLocale } from '@/shared/i18n';
import type { ErrorInfo } from '@/shared/lib/apiErrors';
import { copyText } from '@/shared/lib/copyText';
import { withOpacity } from '@/shared/lib/colors';
import type { ErrorKind } from '@/shared/lib/errorCatalog';
import { ROUTES } from '@/shared/constants/routes';
import { ConsentActions } from '@/shared/ui/loading/ConsentActions';
import { Sticker } from '@/shared/ui/Sticker';
import type { StickerName } from '@/shared/ui/stickers';

type Action = 'retry' | 'reload' | 'home' | 'bot' | 'consent' | 'none';

/** Стикеры — только из реестра бэкенда; остальным видам пока иконка. */
const VIEW: Record<
  ErrorKind,
  { Icon: ElementType; sticker?: StickerName; action: Action }
> = {
  offline: { Icon: WifiOff, sticker: 'error_crying', action: 'retry' },
  server_down: { Icon: ServerOff, sticker: 'error_crying', action: 'retry' },
  server_starting: { Icon: Hourglass, action: 'retry' },
  maintenance: { Icon: Wrench, action: 'retry' },
  rate_limited: { Icon: Timer, action: 'retry' },
  session_expired: { Icon: KeyRound, sticker: 'error_crying', action: 'retry' },
  not_allowed: { Icon: Lock, sticker: 'error_forbidden', action: 'bot' },
  banned: { Icon: Ban, sticker: 'error_forbidden', action: 'none' },
  frozen: { Icon: Snowflake, sticker: 'error_forbidden', action: 'retry' },
  consent: { Icon: FileCheck, action: 'consent' },
  feature_disabled: {
    Icon: PowerOff,
    sticker: 'error_forbidden',
    action: 'home',
  },
  limit_reached: { Icon: Gauge, action: 'home' },
  not_found: { Icon: SearchX, sticker: 'error_crying', action: 'home' },
  outdated: { Icon: RefreshCw, action: 'reload' },
  unexpected: { Icon: AlertTriangle, sticker: 'error_crying', action: 'retry' },
  no_telegram: { Icon: ShieldAlert, sticker: 'error_forbidden', action: 'bot' },
};

const BOT_URL: string | undefined = import.meta.env.VITE_BOT_URL;

interface Props {
  /** `null` — диагностика ещё идёт. */
  kind: ErrorKind | null;
  info: ErrorInfo;
  onRetry?: () => void;
  /** Внутри страницы: меньше стикер, без отступов под полный экран. */
  compact?: boolean;
}

export function ErrorContent({ kind, info, onRetry, compact }: Props) {
  const theme = useTheme();
  const { t, locale } = useLocale();
  const [openedAt] = useState(() => new Date());
  const [copied, setCopied] = useState(false);

  if (kind === null) {
    return (
      <p className="text-sm font-medium" style={{ color: theme.hint_color }}>
        {t('errors.checking')}
      </p>
    );
  }

  const { Icon, sticker, action } = VIEW[kind];
  const accent =
    kind === 'maintenance' ? '#f59e0b' : theme.destructive_text_color;
  const icon = <Icon style={{ color: accent }} size={compact ? 40 : 64} />;
  const when = (unix: number) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(unix * 1000));

  // строка причины: у перерыва и ограничения текст приходит от администратора
  let reason = t(`errors.${kind}.reason`);
  if (
    (kind === 'maintenance' || kind === 'banned' || kind === 'frozen') &&
    info.message
  ) {
    reason = info.message;
  }
  const extra: string[] = [];
  if (kind === 'maintenance' && info.until) {
    extra.push(t('errors.maintenance.until', { time: when(info.until) }));
  }
  if (kind === 'frozen' && info.until) {
    extra.push(t('errors.frozen.until', { time: when(info.until) }));
  }
  if (kind === 'banned') {
    extra.push(
      info.until
        ? t('errors.banned.until', { time: when(info.until) })
        : t('errors.banned.forever'),
    );
  }
  if (kind === 'rate_limited' && info.retryAfter) {
    const [value, unit] =
      info.retryAfter >= 3600
        ? [Math.ceil(info.retryAfter / 3600), 'hour' as const]
        : info.retryAfter >= 60
          ? [Math.ceil(info.retryAfter / 60), 'minute' as const]
          : [info.retryAfter, 'second' as const];
    const wait = new Intl.RelativeTimeFormat(locale).format(value, unit);
    extra.push(`${t('errors.rate_limited.again')} ${wait}`);
  }

  const showCode = kind === 'unexpected' && info.requestId;
  const hasDetails = Boolean(info.code ?? info.status ?? info.requestId);

  const button = {
    className:
      'flex items-center gap-2 rounded-xl px-6 py-2.5 text-base leading-none font-medium transition-transform duration-300 active:scale-95',
    style: {
      backgroundColor: theme.accent_color,
      color: theme.button_text_color,
    },
  };

  async function copy() {
    if (info.requestId && (await copyText(info.requestId))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 px-6">
      {sticker ? (
        <Sticker name={sticker} size={compact ? 96 : 128} fallback={icon} />
      ) : (
        icon
      )}

      <div className="text-center">
        <p
          className="text-base font-medium tracking-widest uppercase"
          style={{ color: theme.text_color }}
        >
          {t(`errors.${kind}.title`)}
        </p>
        <p
          className="mt-1 text-sm font-medium"
          style={{ color: theme.hint_color }}
        >
          {reason}
        </p>
        {extra.map((line) => (
          <p
            key={line}
            className="mt-1 text-sm font-medium"
            style={{ color: theme.hint_color }}
          >
            {line}
          </p>
        ))}
      </div>

      <div
        className="w-full max-w-sm rounded-xl px-4 py-3 text-sm"
        style={{
          backgroundColor: withOpacity(theme.hint_color, 0.12),
          color: theme.text_color,
        }}
      >
        <p className="font-medium" style={{ color: theme.hint_color }}>
          {t('errors.todo')}
        </p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>{t(`errors.${kind}.todo1`)}</li>
          <li>{t(`errors.${kind}.todo2`)}</li>
        </ul>
      </div>

      {showCode && (
        <button
          onClick={() => void copy()}
          className="flex items-center gap-2 text-sm font-medium"
          style={{ color: theme.link_color }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied
            ? t('errors.copied')
            : `${t('errors.copy')}: ${info.requestId}`}
        </button>
      )}

      {action === 'retry' && onRetry && (
        <button onClick={onRetry} {...button}>
          <RefreshCw size={16} />
          {t('buttons.retry')}
        </button>
      )}
      {action === 'reload' && (
        <button onClick={() => window.location.reload()} {...button}>
          <RefreshCw size={16} />
          {t('buttons.reload')}
        </button>
      )}
      {action === 'home' && (
        <button onClick={() => window.location.assign(ROUTES.home)} {...button}>
          {t('buttons.home')}
        </button>
      )}
      {action === 'consent' && <ConsentActions />}
      {action === 'bot' && BOT_URL && (
        <a href={BOT_URL} {...button}>
          {t('buttons.open_bot')}
        </a>
      )}

      {hasDetails && (
        <details
          className="w-full max-w-sm text-xs"
          style={{ color: theme.hint_color }}
        >
          <summary className="cursor-pointer text-center">
            {t('errors.details')}
          </summary>
          <dl className="mt-2 space-y-1 break-all">
            {info.code && (
              <Row label={t('errors.details.code')} value={info.code} />
            )}
            {info.status && (
              <Row
                label={t('errors.details.status')}
                value={String(info.status)}
              />
            )}
            {info.requestId && (
              <Row label={t('errors.details.request')} value={info.requestId} />
            )}
            <Row
              label={t('errors.details.time')}
              value={openedAt.toLocaleString(locale)}
            />
          </dl>
        </details>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="text-right font-mono">{value}</dd>
    </div>
  );
}
