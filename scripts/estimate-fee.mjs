#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const datasetUrl = new URL('../data/fees-and-codes.json', import.meta.url);
const { offers, ongoingFees, verification } = JSON.parse(readFileSync(datasetUrl, 'utf8'));

const help = `Usage: node scripts/estimate-fee.mjs [options]
  --card virtual|physical  Card type (default virtual)
  --promo | --no-promo     Apply or omit the matching checkout code (default apply)
  --spend AMOUNT           One crypto-funded purchase in USD equivalent (default 0)
  --non-usd                Include FX for a purchase outside the card currency
  --selected-merchant      Charge the selected-merchant fee after the monthly waiver
  --atm AMOUNT             Physical-card withdrawal in USD equivalent (default 0)
  --card-currency USD|HKD  ATM fee schedule (default USD, assumes no prior withdrawals)
  --json                   Print JSON
  --help, -h               Show usage

Examples:
  node scripts/estimate-fee.mjs --card virtual --spend 100 --non-usd
  node scripts/estimate-fee.mjs --card physical --atm 12000 --json`;

function readOptions(args) {
  const options = { card: 'virtual', promo: true, spend: 0, nonUsd: false,
    selectedMerchant: false, atm: 0, cardCurrency: 'USD', json: false };
  const flags = { '--promo': ['promo', true], '--no-promo': ['promo', false],
    '--non-usd': ['nonUsd', true], '--selected-merchant': ['selectedMerchant', true],
    '--json': ['json', true] };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (Object.hasOwn(flags, arg)) {
      const [key, value] = flags[arg];
      options[key] = value;
      continue;
    }
    if (!['--card', '--card-currency', '--spend', '--atm'].includes(arg)) {
      throw new Error(`Unknown option: ${arg}`);
    }
    const value = args[++i];
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`${arg} requires a value.`);
    }
    if (arg === '--card') {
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
      options[arg.slice(2)] = amount;
    }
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
    const lowerTier = Math.min(atm, rates.usdCardMonthlyThresholdUsd);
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

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(help);
} else {
  try {
    const options = readOptions(args);
    const result = estimate(options);
    if (options.json) console.log(JSON.stringify(result, null, 2));
    else printEstimate(result);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}
