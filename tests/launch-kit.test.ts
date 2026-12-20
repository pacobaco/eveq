import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPoweredByBadgeEnabled } from 'eveq/server';
import {
  EMBED_PATH,
  LAUNCH_HEADLINE,
  LAUNCH_LEDE,
  MANIFESTO_LINES,
  landingEmbedTitle,
} from '@/lib/launch';

const root = path.resolve(import.meta.dirname, '..');

const BANNED = [
  /\bprices?\b/i,
  /\bpricing\b/i,
  /\bfree trials?\b/i,
  /\bpricing tiers?\b/i,
  /\btiers?\b/i,
  /vercel\.app/i,
  /\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/,
];

function read(rel: string): string {
  return readFileSync(path.join(root, rel), 'utf8');
}

function marketingFiles(): string[] {
  const dir = path.join(root, 'docs/marketing');
  const posts = readdirSync(path.join(dir, 'posts')).map((name) => `docs/marketing/posts/${name}`);
  return ['docs/marketing/positioning.md', ...posts];
}

describe('powered by badge flag', () => {
  it('defaults on and turns off only when explicitly disabled', () => {
    expect(isPoweredByBadgeEnabled({})).toBe(true);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: '' })).toBe(true);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: 'true' })).toBe(true);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: 'false' })).toBe(false);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: '0' })).toBe(false);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: 'off' })).toBe(false);
    expect(isPoweredByBadgeEnabled({ EVEQ_POWERED_BY_BADGE: 'no' })).toBe(false);
  });
});

describe('launch kit copy', () => {
  it('uses Own your stage positioning and the existing embed route', () => {
    expect(LAUNCH_HEADLINE).toBe('Own your stage');
    expect(LAUNCH_LEDE.toLowerCase()).toContain('live-sessions kit');
    expect(MANIFESTO_LINES.length).toBeGreaterThanOrEqual(4);
    expect(EMBED_PATH).toBe('/embed/player');
    expect(landingEmbedTitle('Johnny Babylon')).toBe('Johnny Babylon live embed');
  });

  it('keeps launch copy and marketing drafts free of banned public claims', () => {
    const files = [
      'lib/launch.ts',
      'app/page.tsx',
      'app/layout.tsx',
      'lib/PoweredByBadge.tsx',
      'lib/LandingEmbed.tsx',
      ...marketingFiles(),
    ];
    for (const file of files) {
      const text = read(file);
      for (const pattern of BANNED) {
        expect(text, `${file} matched ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it('ships copy-ready community drafts and tells the owner to post himself', () => {
    const readme = read('docs/marketing/posts/README.md');
    expect(readme).toMatch(/owner to post himself/i);
    expect(readme).toMatch(/auto-post/i);
    for (const name of [
      'r-wearethemusicmakers.md',
      'r-obs.md',
      'guitar-forums.md',
      'dev-to.md',
      'x-thread.md',
    ]) {
      const text = read(`docs/marketing/posts/${name}`);
      expect(text.length).toBeGreaterThan(200);
      expect(text).toMatch(/YOUR_PUBLIC_URL/);
    }
  });
});

describe('ci matrix', () => {
  it('does not list the retired macos-13 runner', () => {
    const workflow = read('.github/workflows/ci.yml');
    expect(workflow).toContain('macos-latest');
    expect(workflow).not.toContain('macos-13');
  });
});
