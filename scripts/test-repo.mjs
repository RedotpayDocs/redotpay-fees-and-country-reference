import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const readme = read('README.md');
const data = JSON.parse(read('data/fees-and-codes.json'));
const base = 'https://docs-redotpay.com';
const locales = ['fr', 'ar', 'es', 'bn', 'ur', 'pt', 'tr'];
const toolPaths = ['fee-calculator', 'usdt-deposit-calculator', 'country-checker', 'promo-code-debugger'];

assert.equal(data.schemaVersion, '1.1.0');
assert.equal(data.canonicalSource, base + '/codes.json');
assert.equal(data.referenceHub, base + '/');
assert.deepEqual(data.verification, {
  appVerifiedAt: '2026-12-13',
  checkoutPriceTestedAt: '2026-12-13',
  checkoutPriceTestRegion: 'Asia',
  officialCheckedAt: '2026-12-02',
  officialRechecks: {
    signupReward: '2026-12-03', issuanceRestrictions: '2026-12-03',
    deliveryRestrictions: '2026-12-03', depositNetworks: '2026-12-03',
  },
});
assert.match(readme, /Saudi Arabia guide.*2026-12-11/);
assert.ok(readme.includes('Confirm the discounted total before authorizing any non-refundable payment.'));
const { registrationReferral, virtualCard, physicalCard } = data.offers;
assert.equal(registrationReferral.code, '9g8dp');
assert.equal(registrationReferral.inviteUrl, 'https://url.hk/i/en/9g8dp');
assert.equal(registrationReferral.rewardUsd, 5);
assert.equal(registrationReferral.validityDays, 30);
assert.equal(registrationReferral.usableForIssuance, false);
for (const [card, code, price] of [[virtualCard, 'cardv', 10], [physicalCard, 'cardp', 100]]) {
  assert.equal(card.code, code);
  assert.equal(card.standardPriceUsd, price);
  assert.equal(card.discountedPriceUsd, price * 0.8);
  assert.equal(card.discountPercent, 20);
  assert.equal(card.savingsUsd, price * 0.2);
}
assert.equal(physicalCard.shippingIncluded, false);
assert.equal(data.offers.sendOffers.usableForCardIssuance, false);
assert.equal(data.ongoingFees.cryptoConversionRate, 0.01);
assert.equal(data.ongoingFees.nonCardCurrencyFxRate, 0.012);
assert.ok(Object.values(data.officialSources).every(url => url.startsWith('https://helpcenter.redotpay.com/en/articles/')));
assert.deepEqual(data.usdtNetworkDefaults.illustrativeSenderFeesUsdt, [0.1, 0.5, 1, 1.5]);
assert.match(data.usdtNetworkDefaults.note, /illustrative/i);
assert.deepEqual(Object.values(data.tools).sort(),
  [base + '/tools/', ...toolPaths.map(path => base + '/tools/' + path + '/')].sort());
assert.deepEqual(data.hubs.merchants, { url: base + '/works-with/', count: 30 });
assert.deepEqual(data.hubs.comparisons, { url: base + '/compare/', count: 10 });
assert.deepEqual(data.hubs.localizedPromo, Object.fromEntries(locales.map(locale =>
  [locale, base + '/' + locale + '/promo-code/'])));
console.log('PASS JSON schema, evidence dates, offers, fees and hubs');

const index = read('docs/merchants-and-tools.md');
const links = [...index.matchAll(/\]\((https:\/\/docs-redotpay\.com\/[^)]+)\)/g)].map(m => m[1]);
assert.equal(links.length, 51);
assert.equal(new Set(links).size, 51);
const merchantGroups = index.split(/^### /m).slice(1);
assert.deepEqual(merchantGroups.map(group => group.match(/\/works-with\/[a-z0-9-]+\//g)?.length), [9, 8, 13]);
assert.equal(links.filter(url => url.startsWith(data.hubs.comparisons.url)).length, 10);
for (const tool of toolPaths) assert.ok(links.includes(base + '/tools/' + tool + '/'));
for (const locale of locales) assert.ok(links.includes(base + '/' + locale + '/'));
console.log('PASS Index: 30 merchants, 10 comparisons, 4 tools, 7 localized hubs');

const expected = {
  DZA: ['Algeria', 'DZD'], BGD: ['Bangladesh', 'BDT'], EGY: ['Egypt', 'EGP'],
  PAK: ['Pakistan', 'PKR'], AGO: ['Angola', 'AOA'], SAU: ['Saudi Arabia', 'SAR'],
  TUN: ['Tunisia', 'TND'], IND: ['India', 'INR'], ARE: ['United Arab Emirates', 'AED'],
  BRA: ['Brazil', 'BRL'], ARG: ['Argentina', 'ARS'], COL: ['Colombia', 'COP'],
  MEX: ['Mexico', 'MXN'], MDG: ['Madagascar', 'MGA'], MOZ: ['Mozambique', 'MZN'],
  MAR: ['Morocco', 'MAD'], VEN: ['Venezuela', 'VES'], TUR: ['Turkey', 'TRY'],
};
const restricted = new Set(['IND', 'MAR', 'VEN', 'TUR']);
const noOffers = /cardv|cardp|9g8dp|url\.hk|promo-code|signup\//i;
const absent = 'Absent from published list';
const [header, ...lines] = read('data/country-matrix.csv').replace(/\r?\n$/, '').split(/\r?\n/);
assert.equal(header, 'country,iso3,currency,registration_list_status,virtual_issuance_status,physical_delivery_status,local_regulatory_note,reference_url');
assert.equal(lines.length, 18);
const markets = new Map();
for (const line of lines) {
  // Only the free-text note needs quoting in this dataset.
  const match = /^([^",]+),([A-Z]{3}),([A-Z]{3}),([^",]+),([^",]+),([^",]+),("(?:[^"]|"")*"|[^",]+),([^",]+)$/.exec(line);
  assert.ok(match, 'Malformed CSV record: ' + line);
  const [, country, iso, currency, registration, issuance, delivery, rawNote, url] = match;
  const note = rawNote.replace(/^"|"$/g, '').replaceAll('""', '"');
  assert.ok(note.trim());
  assert.ok(!markets.has(iso), 'Duplicate ISO3: ' + iso);
  assert.deepEqual([country, currency], expected[iso]);
  assert.equal(registration, iso === 'VEN' ? 'Restricted' : absent);
  assert.equal(issuance, restricted.has(iso) ? 'Restricted' : absent);
  assert.equal(delivery, restricted.has(iso) || ['EGY', 'TUN'].includes(iso) ? 'Restricted' : absent);
  const slug = iso === 'ARE' ? 'uae' : country.toLowerCase().replaceAll(' ', '-');
  assert.equal(url, base + '/countries/' + slug + '/');
  const markdown = readme.split('\n').find(row => row.startsWith('| [' + country + '](' + url + ')'));
  assert.ok(markdown, 'Missing country in README: ' + country);
  assert.deepEqual(markdown.split('|').slice(2, 5).map(s => s.trim()),
    [registration, issuance, delivery].map(s => s === absent ? 'Unlisted' : s));
  if (restricted.has(iso)) assert.doesNotMatch(line + markdown, noOffers);
  markets.set(iso, { country, currency, registration, issuance, delivery, note, url });
}
console.log('PASS CSV and README: 18 unique markets, 4 issuance restrictions, 6 delivery restrictions');

function run(args, expectedExit = 0) {
  const result = spawnSync(process.execPath, [join(root, 'scripts/estimate-fee.mjs'), ...args], { encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, expectedExit, args.join(' ') + '\n' + result.stderr);
  if (expectedExit) {
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Error:/);
  } else {
    assert.equal(result.stderr, '');
  }
  return result.stdout;
}
const json = (...args) => JSON.parse(run([...args, '--json']));
const help = run(['--help']);
assert.equal(run(['-h']), help);
for (const flag of ['--country', '--usdt-budget', '--sender-fee', '--min-deposit', '--prior-atm-usd']) {
  assert.ok(help.includes(flag));
}
assert.match(run([]), /Issuance \$8\.00/);
assert.match(run(['--card', 'physical']), /Issuance \$80\.00/);
assert.equal(json().issuance.promoCode, 'cardv');
assert.equal(json('--card', 'physical').issuance.promoCode, 'cardp');
assert.equal(json('--no-promo').issuance.promoCode, null);
assert.equal(json('--no-promo', '--promo').totalFeesUsd, 8);
const purchase = ['--spend', '100', '--non-usd'];
assert.match(run(purchase), /Spend fees \$2\.20[\s\S]*transaction fees \$10\.20/);
assert.equal(json(...purchase).totalFeesUsd, 10.2);
assert.equal(json('--spend', '10', '--selected-merchant').spend.selectedMerchantFeeUsd, 0.5);
assert.equal(json('--atm', '200').warnings.length, 1);
const physical = ['--card', 'physical'];
assert.equal(json(...physical, '--no-promo', '--atm', '200', '--card-currency', 'USD').totalFeesUsd, 104);
assert.equal(json(...physical, '--atm', '12000').atm.atmFeeUsd, 260);
assert.equal(json(...physical, '--atm', '200', '--prior-atm-usd', '9900').atm.atmFeeUsd, 5);
assert.equal(json(...physical, '--atm', '12000', '--card-currency', 'HKD').atm.atmFeeUsd, 240);
console.log('PASS CLI: help, issuance, purchase, FX, selected merchant and ATM tiers');

for (const [iso, market] of markets) {
  const blocked = restricted.has(iso);
  const text = run(['--country', market.country]);
  const raw = run(['--country', iso.toLowerCase(), '--json']);
  const result = JSON.parse(raw);
  assert.equal(result.iso3, iso);
  assert.equal(result.country, market.country);
  assert.equal(result.currency, market.currency);
  assert.equal(result.registration_list_status, market.registration);
  assert.equal(result.virtual_issuance_status, market.issuance);
  assert.equal(result.physical_delivery_status, market.delivery);
  assert.equal(result.local_regulatory_note, market.note);
  assert.equal(result.promoEligible, !blocked);
  assert.equal(result.deliveryRestricted, market.delivery === 'Restricted');
  assert.equal(result.virtualCode, blocked ? null : 'cardv');
  assert.equal(result.physicalCode, market.delivery === 'Restricted' ? null : 'cardp');
  assert.equal(result.referralCode, blocked ? null : '9g8dp');
  assert.equal(result.reference_url, blocked ? null : market.url);
  assert.ok(text.includes(market.note));
  assert.ok(text.includes('Physical delivery: ' + market.delivery));
  if (blocked) {
    const byName = run(['--country', market.country, '--json']);
    assert.deepEqual(JSON.parse(byName), result);
    const combined = run(['--card', 'physical', '--promo', '--country', iso]);
    const output = text + raw + byName + combined;
    assert.doesNotMatch(output, noOffers);
    assert.doesNotMatch(output, /https?:\/\/|issuanceSavingsUsd/i);
  } else {
    assert.ok(text.includes(market.url));
    assert.match(text, /cardv/);
    if (result.deliveryRestricted) assert.doesNotMatch(text + raw, /cardp/i);
    else assert.match(text, /cardp/);
  }
}
assert.equal(json('--country', 'aLgErIa').virtualCode, 'cardv');
console.log('PASS CLI: name and ISO3 lookups, restricted output isolation and delivery guards');

const target = ['--usdt-budget', '28'];
const budget = json(...target, '--sender-fee', '1');
assert.deepEqual(json(...target), budget);
assert.equal(budget.recommendedWithdrawalUsdt, 29);
assert.equal(budget.netArrivalUsdt, 28);
assert.equal(budget.status, 'pass');
const raised = json(...target, '--sender-fee', '1', '--min-deposit', '30');
assert.equal(raised.recommendedWithdrawalUsdt, 31);
assert.equal(raised.netArrivalUsdt, 30);
assert.equal(raised.targetOnlyShortfallUsdt, 2);
assert.match(run([...target, '--min-deposit', '30']), /falls short[\s\S]*31 USDT[\s\S]*30 USDT/);
assert.equal(json('--usdt-budget', '0.1', '--sender-fee', '0.2').recommendedWithdrawalUsdt, 0.3);
assert.equal(json(...target, '--sender-fee', '0').netArrivalUsdt, 28);
for (const args of [['--country'], ['--country', 'unknown'], ['--country', 'IND', '--country', 'DZA'],
  ['--sender-fee', '1'], ['--min-deposit', '2'], ['--usdt-budget', '-1'], [...target, '--sender-fee', 'NaN'],
  [...target, '--min-deposit', '0.0000001'], ['--prior-atm-usd', '-1'], ['--spend', 'Infinity']]) run(args, 1);
console.log('PASS CLI: USDT net arrival, minimum, decimal precision and invalid inputs');

// Split each term so this check can scan its own source without an exception.
const denylist = [
  'guide-' + 'redotpay', 'redotpay' + 'faq', 'pay' + '8u', 'cou' + 'po', '3wi' + 'yh',
  'red' + '08', 'off' + '20', 'red' + '80', 'rdp' + '02', 'rdp' + '20',
];
function scan(directory) {
  let files = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files += scan(path);
    } else {
      const content = readFileSync(path, 'utf8').toLowerCase();
      for (const term of denylist) assert.ok(!content.includes(term), 'Disallowed term in ' + path);
      files++;
    }
  }
  return files;
}
console.log('PASS Denylist: ' + scan(root) + ' files scanned, 0 matches');
console.log('All checks passed.');
