import { useState } from 'react';

import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, BTN_ACCENT, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction } from '@/features/admin/hooks/useAdmin';
import { parseLocalDateTime } from '@/features/admin/lib';
import {
  dryRunBroadcast,
  previewBroadcast,
  saveBroadcast,
  startBroadcast,
  testBroadcast,
} from '@/features/broadcast/api';
import { ButtonsEditor } from '@/features/broadcast/components/ButtonsEditor';
import { ClassicEditor } from '@/features/broadcast/components/ClassicEditor';
import { RichEditor } from '@/features/broadcast/components/RichEditor';
import { SegmentForm } from '@/features/broadcast/components/SegmentForm';
import { broadcastError } from '@/features/broadcast/errors';
import { draftIssues, emptyDraft } from '@/features/broadcast/lib';
import type {
  BroadcastFormat,
  ClassicBody,
  Draft,
  RichBody,
} from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

interface Props {
  initial: Draft;
  onClose: () => void;
  /** Открыть карточку рассылки (после запуска или dry-run). */
  onOpen: (id: number) => void;
}

const FORMATS: BroadcastFormat[] = ['classic', 'rich'];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-fg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

/** Редактор черновика: содержимое, кнопки, получатели; тест, dry-run и запуск. */
export function BroadcastEditor({ initial, onClose, onOpen }: Props) {
  const { t } = useLocale();
  const [draft, setDraft] = useState<Draft>(initial);
  const [notice, setNotice] = useState('');
  const [launch, setLaunch] = useState(false);
  const [when, setWhen] = useState('');
  const save = useAdminAction(saveBroadcast);
  const test = useAdminAction(testBroadcast);
  const dry = useAdminAction(dryRunBroadcast);
  const start = useAdminAction(startBroadcast);
  const preview = useAdminAction(previewBroadcast);
  const issues = draftIssues(draft);

  const ensureSaved = async () => {
    const id = await save.mutateAsync(draft);
    setDraft((d) => ({ ...d, id }));
    return id;
  };

  const run = async (action: (id: number) => Promise<void>) => {
    setNotice('');
    try {
      await action(await ensureSaved());
    } catch {
      /* ошибка видна через состояние мутации */
    }
  };

  const error = save.error ?? test.error ?? dry.error ?? start.error;
  const at = when ? parseLocalDateTime(when) : null;

  const openLaunch = () =>
    void run(async (id) => {
      await preview.mutateAsync({ id, segment: draft.segment });
      setLaunch(true);
    });

  return (
    <div className="flex flex-col gap-5">
      <button type="button" className={`${BTN} self-start`} onClick={onClose}>
        ‹ {t('broadcast.back')}
      </button>

      <Section title={t('broadcast.title')}>
        <input
          className={INPUT}
          value={draft.title}
          maxLength={80}
          placeholder={t('broadcast.titlePlaceholder')}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <div className="flex gap-2">
          {FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              className={`rounded-xl border px-3 py-1 text-sm ${
                draft.format === f
                  ? 'bg-accent border-transparent text-white'
                  : 'border-line bg-card text-fg'
              }`}
              onClick={() =>
                f !== draft.format &&
                setDraft({ ...draft, format: f, body: emptyDraft(f).body })
              }
            >
              {t(`broadcast.format.${f}` as 'broadcast.format.classic')}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t('broadcast.content')}>
        {draft.format === 'classic' ? (
          <ClassicEditor
            body={draft.body as ClassicBody}
            onChange={(body) => setDraft({ ...draft, body })}
          />
        ) : (
          <RichEditor
            body={draft.body as RichBody}
            onChange={(body) => setDraft({ ...draft, body })}
          />
        )}
      </Section>

      <Section title={t('broadcast.buttons')}>
        <ButtonsEditor
          rows={draft.buttons}
          onChange={(buttons) => setDraft({ ...draft, buttons })}
        />
      </Section>

      <Section title={t('broadcast.recipients')}>
        <SegmentForm
          segment={draft.segment}
          onChange={(segment) => setDraft({ ...draft, segment })}
          ensureSaved={ensureSaved}
        />
      </Section>

      {issues.length > 0 && (
        <ul className="text-sm text-red-500">
          {issues.map((i) => (
            <li key={i}>
              {t(`broadcast.issue.${i}` as 'broadcast.issue.empty')}
            </li>
          ))}
        </ul>
      )}
      {error != null && (
        <p className="text-sm text-red-500">{broadcastError(t, error)}</p>
      )}
      {notice && <p className="text-fg text-sm">{notice}</p>}

      <div className={`${CARD} flex flex-col gap-2 p-3`}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={BTN}
            disabled={save.isPending}
            onClick={() =>
              void run(async () => setNotice(t('broadcast.saved')))
            }
          >
            {t('broadcast.save')}
          </button>
          <button
            type="button"
            className={BTN}
            disabled={issues.length > 0 || test.isPending}
            onClick={() =>
              void run(async (id) => {
                const res = await test.mutateAsync(id);
                setNotice(
                  t(
                    res.outcome === 'sent'
                      ? 'broadcast.test.sent'
                      : 'broadcast.test.fallback',
                  ),
                );
              })
            }
          >
            {t('broadcast.test')}
          </button>
          <button
            type="button"
            className={BTN}
            disabled={issues.length > 0 || dry.isPending}
            onClick={() =>
              void run(async (id) => {
                const res = await dry.mutateAsync(id);
                onOpen(res.id);
              })
            }
          >
            {t('broadcast.dry')}
          </button>
        </div>
        <button
          type="button"
          className={BTN_ACCENT}
          disabled={issues.length > 0}
          onClick={openLaunch}
        >
          {t('broadcast.launch')}
        </button>
      </div>

      <ConfirmSheet
        open={launch}
        title={t('broadcast.launch.title')}
        text={t('broadcast.launch.text', { n: preview.data?.count ?? 0 })}
        pending={start.isPending}
        error={start.error}
        confirmLabel={
          at ? t('broadcast.launch.schedule') : t('broadcast.launch.now')
        }
        onClose={() => setLaunch(false)}
        onConfirm={() =>
          void run(async (id) => {
            await start.mutateAsync({ id, at });
            setLaunch(false);
            onOpen(id);
          })
        }
      >
        <label className="text-hint flex flex-col gap-1 text-sm">
          {t('broadcast.launch.when')}
          <input
            type="datetime-local"
            className={INPUT}
            value={when}
            onChange={(e) => setWhen(e.target.value)}
          />
        </label>
      </ConfirmSheet>
    </div>
  );
}
