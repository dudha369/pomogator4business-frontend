import { openSealed, type KeyPair } from '@/features/privacy/crypto';
import { apiGet } from '@/shared/api/client';
import type { Schema } from '@/shared/api/schema';
import type { ArchivePage } from '@/features/archive/types';

type Entry = ArchivePage['entries'][number];
type Snapshot = Pick<NonNullable<Entry['old']>, 'text' | 'entities'>;

interface Secret {
  old_text?: string;
  new_text?: string;
  media_name?: string;
  old_snapshot?: Snapshot;
  new_snapshot?: Snapshot;
}

// только в памяти: после перезагрузки пароль вводится заново
let pair: KeyPair | null = null;
export const isUnlocked = () => pair !== null;
export const setKeys = (value: KeyPair | null) => {
  pair = value;
};

const view = (current: Entry['old'], secret?: Snapshot): Entry['old'] =>
  current && secret
    ? { ...current, text: secret.text, entities: secret.entities ?? [] }
    : current;

function mergeSecret(entry: Entry, secret: Secret | null): Entry {
  if (!secret) {
    // заперто: показываем замок вместо пустой записи
    return {
      ...entry,
      old_text: '🔒',
      new_text: entry.event === 'edited' ? '🔒' : entry.new_text,
    };
  }
  return {
    ...entry,
    old_text: secret.old_text ?? null,
    new_text: secret.new_text ?? null,
    media_name: secret.media_name ?? entry.media_name,
    old: view(entry.old, secret.old_snapshot),
    new: view(entry.new, secret.new_snapshot),
  };
}

export async function decryptPage(page: ArchivePage): Promise<ArchivePage> {
  if (page.entries.length === 0) return page;
  const query = page.entries.map((e) => `ids=${e.log_id}`).join('&');
  const sealed = await apiGet<Schema<'SealedEntryOut'>[]>(
    `/api/privacy/entries?${query}`,
  );
  if (sealed.length === 0) return page;
  const secrets = new Map<number, Secret | null>();
  for (const row of sealed) {
    // запись под прежним ключом (после сброса) остаётся с замком
    const secret = pair
      ? await openSealed<Secret>(row.data, pair).catch(() => null)
      : null;
    secrets.set(row.log_id, secret);
  }
  return {
    ...page,
    entries: page.entries.map((entry) =>
      secrets.has(entry.log_id)
        ? mergeSecret(entry, secrets.get(entry.log_id)!)
        : entry,
    ),
  };
}
