import { detectPlatform } from '../src/lib/detectPlatform';

const UA = {
  windows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  android:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
  linux:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
};

describe('detectPlatform', () => {
  it.each([
    ['windows', UA.windows, 'windows'],
    ['macOS', UA.mac, 'macos'],
    ['iPhone', UA.iphone, 'ios'],
    ['iPad classique', UA.ipad, 'ios'],
    ['Android (prioritaire sur Linux)', UA.android, 'android'],
    ['Linux', UA.linux, 'linux'],
  ])('reconnaît %s par user agent', (_name, userAgent, expected) => {
    expect(detectPlatform({ userAgent })).toBe(expected);
  });

  it('reconnaît un iPad qui se présente comme macOS', () => {
    expect(detectPlatform({ userAgent: UA.mac, maxTouchPoints: 5 })).toBe('ios');
  });

  it('ne confond pas un Mac sans écran tactile avec un iPad', () => {
    expect(detectPlatform({ userAgent: UA.mac, maxTouchPoints: 0 })).toBe('macos');
  });

  it.each([
    ['Windows', 'windows'],
    ['macOS', 'macos'],
    ['Android', 'android'],
    ['Linux', 'linux'],
    ['Chrome OS', 'linux'],
  ])('utilise userAgentData.platform = %s en priorité', (platform, expected) => {
    expect(detectPlatform({ userAgent: '', userAgentData: { platform } })).toBe(expected);
  });

  it('retombe sur le user agent si userAgentData est inconnu', () => {
    expect(detectPlatform({ userAgent: UA.windows, userAgentData: { platform: 'Plan9' } })).toBe(
      'windows',
    );
  });

  it('renvoie null pour un appareil inconnu ou absent', () => {
    expect(detectPlatform({ userAgent: 'curl/8.0' })).toBeNull();
    expect(detectPlatform({})).toBeNull();
    expect(detectPlatform(undefined)).toBeNull();
  });
});
