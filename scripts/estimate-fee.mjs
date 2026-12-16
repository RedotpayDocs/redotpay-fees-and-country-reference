#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const datasetUrl = new URL('../data/fees-and-codes.json', import.meta.url);
const { offers, ongoingFees, verification, usdtNetworkDefaults } = JSON.parse(readFileSync(datasetUrl, 'utf8'));

const help = `Usage: node scripts/estimate-fee.mjs [options]
  --card virtual|physical  Card type (default virtual)
  --promo | --no-promo     Apply or omit the matching checkout code (default apply)
  --spend AMOUNT           One crypto-funded purchase in USD equivalent (default 0)
  --non-usd                Include FX for a purchase outside the card currency
  --selected-merchant      Charge the selected-merchant fee after the monthly waiver
  --atm AMOUNT             Physical-card withdrawal in USD equivalent (default 0)
  --card-currency USD|HKD  ATM fee schedule (default USD, assumes no prior withdrawals)
  --prior-atm-usd AMOUNT   Previous USD-card withdrawals this month (default 0)

Separate lookup and budget modes:
  --country NAME|ISO3      Show country restrictions and applicable code fields
  --usdt-budget USD        Target net balance, assuming 1 USDT per USD
  --sender-fee USDT        Fee deducted by the sender (default 1)
  --min-deposit USDT       Minimum required net deposit (default 0)
  --json                   Print JSON in any mode
  --help, -h               Show usage

Examples:
  node scripts/estimate-fee.mjs --card virtual --spend 100 --non-usd
  node scripts/estimate-fee.mjs --card physical --atm 12000 --json`;

function readOptions(args) {
  const options = { card: 'virtual', promo: true, spend: 0, nonUsd: false,
    selectedMerchant: false, atm: 0, cardCurrency: 'USD', priorAtmUsd: 0, json: false };
  const flags = { '--promo': ['promo', true], '--no-promo': ['promo', false],
    '--non-usd': ['nonUsd', true], '--selected-merchant': ['selectedMerchant', true],
    '--json': ['json', true] };

  const amounts = {
    '--spend': 'spend', '--atm': 'atm', '--prior-atm-usd': 'priorAtmUsd',
    '--usdt-budget': 'targetUsd', '--sender-fee': 'senderFeeUsdt', '--min-deposit': 'minDepositUsdt',
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (Object.hasOwn(flags, arg)) {
      const [key, value] = flags[arg];
      options[key] = value;
      continue;
    }
    if (!['--card', '--card-currency', '--country'].includes(arg) && !Object.hasOwn(amounts, arg)) {
      throw new Error(`Unknown option: ${arg}`);
    }
    const value = args[++i];
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`${arg} requires a value.`);
    }
    if (arg === '--country') {
      if (options.country !== undefined) throw new Error('Specify one country per lookup.');
      options.country = value.trim().toLowerCase();
    } else if (arg === '--card') {
      if (!['virtual', 'physical'].includes(value)) throw new Error('--card must be virtual or physical.');
      options.card = value;
    } else if (arg === '--card-currency') {
      if (!['USD', 'HKD'].includes(value)) throw new Error('--card-currency must be USD or HKD.');
      options.cardCurrency = value;
    } else {
      const amount = Number(value);
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ||
          !Number.isFinite(amount) || amount * 100 > Number.MAX_SAFE_INTEGER) {
        throw new Error(`${arg} requires a non-negative amount representable in USD cents.`);
      }
      if (['--usdt-budget', '--sender-fee', '--min-deposit'].includes(arg) &&
          (!/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(value) || amount > 1e9)) {
        throw new Error(`${arg} requires at most six decimal places and a maximum of 1000000000.`);
      }
      options[amounts[arg]] = amount;
    }
  }
  if (options.targetUsd === undefined && (options.senderFeeUsdt !== undefined || options.minDepositUsdt !== undefined)) {
    throw new Error('--sender-fee and --min-deposit require --usdt-budget.');
  }
  if (options.country !== undefined && options.targetUsd !== undefined) {
    throw new Error('Run --country and --usdt-budget separately.');
  }
  return options;
}

const cents = (usd) => Math.round((usd + Number.EPSILON) * 100) / 100;

function estimate(options) {
  const { card, promo, spend, nonUsd, selectedMerchant, atm, cardCurrency } = options;
  const offer = card === 'virtual' ? offers.virtualCard : offers.physicalCard;
  const standardUsd = offer.standardPriceUsd;
  const discountedUsd = promo ? offer.discountedPriceUsd : standardUsd;
  const cryptoConversionUsd = cents(spend * ongoingFees.cryptoConversionRate);
  const fxFeeUsd = nonUsd ? cents(spend * ongoingFees.nonCardCurrencyFxRate) : 0;
  const merchant = ongoingFees.selectedMerchants;
  const selectedMerchantFeeUsd = selectedMerchant && spend > 0
    ? cents(Math.max(merchant.minimumUsd, spend * merchant.rate)) : 0;
  const totalSpendFeesUsd = cents(cryptoConversionUsd + fxFeeUsd + selectedMerchantFeeUsd);

  const rates = ongoingFees.atmWithdrawal;
  const warnings = [];
  let atmFeeUsd = 0;
  if (atm > 0 && card === 'virtual') {
    warnings.push('Virtual cards cannot withdraw cash at an ATM. Withdrawal excluded.');
  } else if (cardCurrency === 'HKD') {
    atmFeeUsd = cents(atm * rates.hkdCardRate);
  } else {
    const remaining = Math.max(0, rates.usdCardMonthlyThresholdUsd - options.priorAtmUsd);
    const lowerTier = Math.min(atm, remaining);
    atmFeeUsd = cents(lowerTier * rates.usdCardRateUnder10kMonthly
      + (atm - lowerTier) * rates.usdCardRateOver10kMonthly);
  }

  const caveat = `Illustrative estimate based on published fee rules (checked ${verification.officialCheckedAt}) and publisher-tested issuance prices (${verification.checkoutPriceTestedAt}; code usability checked ${verification.appVerifiedAt}). Not a live quote. Confirm the displayed total in the RedotPay app before authorizing any non-refundable payment.`;
  return {
    issuance: { standardUsd, promoCode: promo ? offer.code : null, discountedUsd,
      issuanceSavingsUsd: standardUsd - discountedUsd },
    spend: { cryptoConversionUsd, fxFeeUsd, selectedMerchantFeeUsd, totalSpendFeesUsd },
    atm: { atmFeeUsd, operatorFeeSeparate: rates.operatorFeeSeparate },
    totalFeesUsd: cents(discountedUsd + totalSpendFeesUsd + atmFeeUsd),
    warnings, caveat,
  };
}

const usd = (amount) => '$' + amount.toFixed(2);
function printEstimate({ issuance, spend, atm, totalFeesUsd, warnings, caveat }) {
  console.log(`Issuance ${usd(issuance.discountedUsd)} | standard ${usd(issuance.standardUsd)} | code ${issuance.promoCode ?? 'none'} | saved ${usd(issuance.issuanceSavingsUsd)}`);
  console.log(`Spend fees ${usd(spend.totalSpendFeesUsd)} | conversion ${usd(spend.cryptoConversionUsd)} | FX ${usd(spend.fxFeeUsd)} | selected merchant ${usd(spend.selectedMerchantFeeUsd)}`);
  console.log(`ATM fee ${usd(atm.atmFeeUsd)} | operator fee separate`);
  console.log(`Issuance + transaction fees ${usd(totalFeesUsd)}`);
  for (const warning of warnings) console.log(`Warning: ${warning}`);
  console.log(caveat);
}

// The matrix uses one record per line. Quoted fields can contain commas and doubled quotes.
function parseRow(line) {
  const fields = [];
  const field = /(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/y;
  let offset = 0;
  do {
    field.lastIndex = offset;
    const match = field.exec(line);
    if (!match) throw new Error('Invalid country matrix quoting.');
    fields.push(match[1] === undefined ? match[2] : match[1].replaceAll('""', '"'));
    offset = field.lastIndex;
  } while (offset < line.length);
  if (fields.length !== 8 || fields.includes('') || line.endsWith(',')) throw new Error('Invalid country matrix row.');
  return fields;
}

function lookupCountry(query) {
  const csv = readFileSync(new URL('../data/country-matrix.csv', import.meta.url), 'utf8');
  const [header, ...lines] = csv.trimEnd().split(/\r?\n/);
  const columns = parseRow(header);
  for (const line of lines) {
    const fields = parseRow(line);
    const row = Object.fromEntries(columns.map((key, i) => [key, fields[i]]));
    if (query !== row.country.toLowerCase() && query !== row.iso3.toLowerCase()) continue;

    // Only an explicit unlisted status may expose codes. Never fall through to a fee estimate.
    const promoEligible = row.virtual_issuance_status === 'Absent from published list';
    const deliveryRestricted = row.physical_delivery_status !== 'Absent from published list';
    return {
      ...row, reference_url: promoEligible ? row.reference_url : null,
      promoEligible, deliveryRestricted,
      virtualCode: promoEligible ? offers.virtualCard.code : null,
      physicalCode: promoEligible && !deliveryRestricted ? offers.physicalCard.code : null,
      referralCode: promoEligible ? offers.registrationReferral.code : null,
      ...(promoEligible && { caveat: 'Unlisted does not guarantee eligibility. Check identity, billing address and local rules. Confirm the discounted total before authorizing any non-refundable payment.' }),
    };
  }
  throw new Error('Unknown country. Use a full country name or ISO3 from the matrix.');
}

function printCountry(row) {
  console.log(`${row.country} (${row.iso3}, ${row.currency})`);
  console.log(`Registration: ${row.registration_list_status}`);
  console.log(`Virtual issuance: ${row.virtual_issuance_status}`);
  console.log(`Physical delivery: ${row.physical_delivery_status}`);
  console.log(row.local_regulatory_note);
  if (!row.promoEligible) return;
  console.log(`Virtual checkout: ${row.virtualCode}`);
  if (row.physicalCode) console.log(`Physical checkout: ${row.physicalCode}`);
  console.log(`Optional registration referral: ${row.referralCode}`);
  console.log(row.caveat);
  console.log(row.reference_url);
}

function budget({ targetUsd, senderFeeUsdt = usdtNetworkDefaults.senderFeeUsdt,
  minDepositUsdt = usdtNetworkDefaults.minDepositUsdt }) {
  // Calculate in millionths of USDT to match the deposit calculator.
  const units = value => Math.round(value * 1e6);
  const target = units(targetUsd);
  const minimum = units(minDepositUsdt);
  const fee = units(senderFeeUsdt);
  const withdrawal = Math.max(target, minimum) + fee;
  const net = withdrawal - fee;
  return {
    targetUsd, senderFeeUsdt, minDepositUsdt,
    targetOnlyShortfallUsdt: Math.max(0, minimum - target) / 1e6,
    recommendedWithdrawalUsdt: withdrawal / 1e6,
    netArrivalUsdt: net / 1e6,
    status: net >= minimum && net >= target ? 'pass' : 'shortfall',
    caveat: 'Assumes 1 USDT per USD and a fee deducted from the withdrawal. ' + usdtNetworkDefaults.note,
  };
}

function printBudget(result) {
  if (result.targetOnlyShortfallUsdt > 0) {
    console.log(`Target alone falls short of the deposit minimum by ${result.targetOnlyShortfallUsdt} USDT.`);
  }
  console.log(`Recommended withdrawal: ${result.recommendedWithdrawalUsdt} USDT`);
  console.log(`Net arrival: ${result.netArrivalUsdt} USDT after a ${result.senderFeeUsdt} USDT fee`);
  console.log(`Target and minimum check: ${result.status}`);
  console.log(result.caveat);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(help);
} else {
  try {
    const options = readOptions(args);
    const [result, print] = options.country !== undefined ? [lookupCountry(options.country), printCountry]
      : options.targetUsd !== undefined ? [budget(options), printBudget]
      : [estimate(options), printEstimate];
    if (options.json) console.log(JSON.stringify(result, null, 2));
    else print(result);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}
