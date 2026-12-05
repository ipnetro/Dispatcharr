import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../store/auth', () => ({
  default: { getState: () => ({ getToken: () => Promise.resolve('token') }) },
}));
vi.mock('../store/channels', () => ({ default: vi.fn() }));
vi.mock('../store/logos', () => ({ default: vi.fn() }));
vi.mock('../store/userAgents', () => ({ default: vi.fn() }));
vi.mock('../store/serverGroups', () => ({ default: vi.fn() }));
vi.mock('../store/playlists', () => ({ default: vi.fn() }));
vi.mock('../store/epgs', () => ({ default: vi.fn() }));
vi.mock('../store/streams', () => ({ default: vi.fn() }));
vi.mock('../store/streamProfiles', () => ({ default: vi.fn() }));
vi.mock('../store/outputProfiles', () => ({ default: vi.fn() }));
vi.mock('../store/settings', () => ({ default: vi.fn() }));
vi.mock('../store/channelsTable', () => ({ default: vi.fn() }));
vi.mock('../store/streamsTable', () => ({ default: vi.fn() }));
vi.mock('../store/users', () => ({ default: vi.fn() }));
vi.mock('../store/connect', () => ({ default: vi.fn() }));
vi.mock('@mantine/notifications', () => ({
  notifications: { show: vi.fn() },
}));

import API from '../api';

const json = (body) => ({
  ok: true,
  text: () => Promise.resolve(JSON.stringify(body)),
});

const page = (start, size) =>
  Array.from({ length: size }, (_, i) => ({
    id: start + i,
    uuid: `u${start + i}`,
  }));

describe('API.getChannels', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns every channel across all pages, in order', async () => {
    // 450 channels at 200 per page -> pages 1, 2, 3.
    globalThis.fetch = vi.fn((url) => {
      const n = Number(new URL(url, 'http://x').searchParams.get('page'));
      const size = n === 3 ? 50 : 200;
      return Promise.resolve(
        json({ count: 450, results: page((n - 1) * 200 + 1, size) })
      );
    });

    const channels = await API.getChannels();

    expect(globalThis.fetch).toHaveBeenCalledTimes(3);
    expect(channels).toHaveLength(450);
    expect(channels[0].id).toBe(1);
    expect(channels[449].id).toBe(450);
  });

  it('returns the first page when everything fits on it', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve(json({ count: 3, results: page(1, 3) }))
    );

    const channels = await API.getChannels();

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(channels.map((c) => c.id)).toEqual([1, 2, 3]);
  });
});
