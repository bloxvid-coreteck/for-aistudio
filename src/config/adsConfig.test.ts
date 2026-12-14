import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADS_CONFIG,
  POPUNDER_LAST_SHOWN_KEY,
  canTriggerPopunder,
  isAdEnabledRoute,
  isValidAdsterraKey,
  isValidPromoScriptSrc,
  recordPopunderTriggered,
} from './adsConfig';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('isAdEnabledRoute allows only /discover, /script/:slug, and /executor', () => {
  assert.equal(isAdEnabledRoute('/discover'), true);
  assert.equal(isAdEnabledRoute('/discover/'), true);
  assert.equal(isAdEnabledRoute('/executor'), true);
  assert.equal(isAdEnabledRoute('/executor/'), true);
  assert.equal(isAdEnabledRoute('/script/bow-forge-auto-farm'), true);
  assert.equal(isAdEnabledRoute('/script/blox-fruits-v4/'), true);

  assert.equal(isAdEnabledRoute('/'), false);
  assert.equal(isAdEnabledRoute('/about-us'), false);
  assert.equal(isAdEnabledRoute('/admin'), false);
  assert.equal(isAdEnabledRoute('/studio'), false);
  assert.equal(isAdEnabledRoute('/creator/vyntrix'), false);
  assert.equal(isAdEnabledRoute('/game/blox-fruits'), false);
  assert.equal(isAdEnabledRoute('/script'), false);
  assert.equal(isAdEnabledRoute('/terms'), false);
  assert.equal(isAdEnabledRoute('/non-existent-page'), false);
});

test('canTriggerPopunder and recordPopunderTriggered enforce cooldown window', () => {
  const storage = createMemoryStorage();
  const t0 = 1_700_000_000_000;

  assert.equal(canTriggerPopunder(t0, 30, storage), true);

  recordPopunderTriggered(t0, storage);
  assert.equal(storage.getItem(POPUNDER_LAST_SHOWN_KEY), String(t0));

  // Within 30-minute cooldown
  assert.equal(canTriggerPopunder(t0 + 15 * 60_000, 30, storage), false);
  assert.equal(canTriggerPopunder(t0 + 29 * 60_000, 30, storage), false);

  // At/after 30-minute cooldown
  assert.equal(canTriggerPopunder(t0 + 30 * 60_000, 30, storage), true);

  // Invalid stored value recovers safely
  storage.setItem(POPUNDER_LAST_SHOWN_KEY, 'not-a-timestamp');
  assert.equal(canTriggerPopunder(t0, 30, storage), true);
});

test('ADS_CONFIG exposes all required slot dimensions and toggle', () => {
  assert.equal(ADS_CONFIG.SHOW_AD_PLACEHOLDERS, true);
  assert.deepEqual(
    [ADS_CONFIG.banner728.width, ADS_CONFIG.banner728.height],
    [728, 90]
  );
  assert.deepEqual(
    [ADS_CONFIG.banner468.width, ADS_CONFIG.banner468.height],
    [468, 60]
  );
  assert.deepEqual(
    [ADS_CONFIG.banner320.width, ADS_CONFIG.banner320.height],
    [320, 50]
  );
  assert.deepEqual(
    [ADS_CONFIG.skyscraper160x600.width, ADS_CONFIG.skyscraper160x600.height],
    [160, 600]
  );
  assert.deepEqual(
    [ADS_CONFIG.skyscraper160x300.width, ADS_CONFIG.skyscraper160x300.height],
    [160, 300]
  );
  assert.equal(typeof ADS_CONFIG.socialBarSrc, 'string');
  assert.equal(typeof ADS_CONFIG.popunderSrc, 'string');
  assert.ok(ADS_CONFIG.popunderCooldownMinutes > 0);
});

test('isValidAdsterraKey and isValidPromoScriptSrc validate slot credentials safely', () => {
  assert.equal(isValidAdsterraKey('a1b2c3d4e5f67890'), true);
  assert.equal(isValidAdsterraKey('short'), false);
  assert.equal(isValidAdsterraKey('bad key!@#'), false);

  assert.equal(
    isValidPromoScriptSrc('https://pl123456.effectivegatecpm.com/ab/cd/ef/script.js'),
    true
  );
  assert.equal(isValidPromoScriptSrc('javascript:alert(1)'), false);
  assert.equal(isValidPromoScriptSrc(''), false);
});

test('popunder storage helpers fail safely when storage throws SecurityError', () => {
  const blockedStorage = {
    getItem() {
      throw new Error('SecurityError: storage blocked');
    },
    setItem() {
      throw new Error('SecurityError: storage blocked');
    },
  };

  assert.equal(canTriggerPopunder(Date.now(), 30, blockedStorage), false);
  assert.equal(canTriggerPopunder(Date.now(), 30, null), false);
  assert.doesNotThrow(() => recordPopunderTriggered(Date.now(), blockedStorage));
  assert.doesNotThrow(() => recordPopunderTriggered(Date.now(), null));
});
