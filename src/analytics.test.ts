import { describe, expect, it } from 'vitest';
import { loadAnalytics, shouldLoadAnalytics } from './analytics';

interface FakeScript {
  type: string;
  src: string;
  defer: boolean;
  attributes: Record<string, string>;
  setAttribute(name: string, value: string): void;
}

function fakeDocument() {
  const appended: FakeScript[] = [];
  return {
    appended,
    createElement(_tag: 'script'): FakeScript {
      return {
        type: '',
        src: '',
        defer: false,
        attributes: {},
        setAttribute(name, value) {
          this.attributes[name] = value;
        },
      };
    },
    head: {
      appendChild(node: FakeScript) {
        appended.push(node);
      },
    },
  };
}

describe('visit statistics (spec 006)', () => {
  it('006-1: loads on the production domain doryma.pl', () => {
    expect(shouldLoadAnalytics('doryma.pl')).toBe(true);
  });

  it('006-2: does not load anywhere else (local dev, UAT preview, copies)', () => {
    for (const host of ['localhost', '127.0.0.1', '[::1]', '192.168.0.10', 'www.doryma.pl', 'uat.doryma.pl', 'doryma.pl.example.com', 'doryma.pawelkowalczyk2001.workers.dev', '']) {
      expect(shouldLoadAnalytics(host), host).toBe(false);
    }
  });

  it('006-1: adds the Cloudflare Web Analytics beacon with the site token', () => {
    const doc = fakeDocument();
    loadAnalytics(doc as unknown as Document, 'doryma.pl');
    expect(doc.appended).toHaveLength(1);
    const script = doc.appended[0]!;
    expect(script.src).toBe('https://static.cloudflareinsights.com/beacon.min.js');
    expect(JSON.parse(script.attributes['data-cf-beacon']!)).toEqual({ token: '26cf93a4e83b4fff822e06256ebae767' });
  });

  it('006-2: adds nothing off the production domain', () => {
    const doc = fakeDocument();
    loadAnalytics(doc as unknown as Document, 'localhost');
    expect(doc.appended).toHaveLength(0);
  });
});
