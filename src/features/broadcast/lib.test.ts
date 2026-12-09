import { describe, expect, it } from 'vitest';

import {
  draftIssues,
  emptyDraft,
  moveItem,
  newBlock,
  parseTokens,
  progress,
  toggle,
  wrapSelection,
} from '@/features/broadcast/lib';
import type {
  BroadcastReport,
  ClassicBody,
  RichBody,
} from '@/features/broadcast/types';

describe('draftIssues', () => {
  it('requires text or a file', () => {
    expect(draftIssues(emptyDraft('classic'))).toContain('empty');
    const d = emptyDraft('classic');
    (d.body as ClassicBody).text = 'hi';
    expect(draftIssues(d)).not.toContain('empty');
  });

  it('limits a caption to 1024 and plain text to 4096', () => {
    const d = emptyDraft('classic');
    (d.body as ClassicBody).text = 'x'.repeat(1025);
    expect(draftIssues(d)).not.toContain('textTooLong');
    (d.body as ClassicBody).media = { type: 'photo', file_id: 'AgACAgI-1' };
    expect(draftIssues(d)).toContain('captionTooLong');
    (d.body as ClassicBody).media = null;
    (d.body as ClassicBody).text = 'x'.repeat(4097);
    expect(draftIssues(d)).toContain('textTooLong');
  });

  it('needs at least one rich block', () => {
    const d = emptyDraft('rich');
    expect(draftIssues(d)).toContain('empty');
    (d.body as RichBody).blocks.push(newBlock('text'));
    expect(draftIssues(d)).not.toContain('empty');
  });

  it('does not treat an empty segment as everyone', () => {
    const d = emptyDraft('classic');
    d.segment.mode = 'filter';
    expect(draftIssues(d)).toContain('emptySegment');
    d.segment.languages = ['en'];
    expect(draftIssues(d)).not.toContain('emptySegment');
    d.segment = { ...d.segment, mode: 'list', include: [] };
    expect(draftIssues(d)).toContain('emptySegment');
  });

  it('checks button count and shape', () => {
    const d = emptyDraft('classic');
    d.buttons = [[{ text: 'a', kind: 'url', url: 'javascript:1' }]];
    expect(draftIssues(d)).toContain('badButton');
    d.buttons = [[{ text: 'a', kind: 'cb', action: 'ack' }]];
    expect(draftIssues(d)).not.toContain('badButton');
    d.buttons = Array.from({ length: 9 }, () => [
      { text: 'a', kind: 'cb' as const, action: 'ack' as const },
    ]);
    expect(draftIssues(d)).toContain('tooManyButtons');
  });
});

describe('helpers', () => {
  it('toggles and moves items without mutating', () => {
    const list = ['a', 'b'];
    expect(toggle(list, 'a')).toEqual(['b']);
    expect(toggle(list, 'c')).toEqual(['a', 'b', 'c']);
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 0, 9)).toEqual([1, 2, 3]);
    expect(list).toEqual(['a', 'b']);
  });

  it('splits recipient tokens', () => {
    expect(parseTokens('@alice 123,\n@bob;  ')).toEqual([
      '@alice',
      '123',
      '@bob',
    ]);
  });

  it('wraps the selection in a tag', () => {
    expect(wrapSelection('hello world', 6, 11, '<b>', '</b>')).toEqual({
      value: 'hello <b>world</b>',
      caret: 14,
    });
  });

  it('computes progress from pending rows', () => {
    const base = { total: 200, pending: 50 } as BroadcastReport;
    expect(progress(base)).toBe(75);
    expect(progress({ ...base, total: 0 })).toBe(0);
  });
});
