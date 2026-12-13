# RedotPay Fees, Funding & Country Reference (2026)

> Independent, unofficial reference maintained alongside docs-redotpay.com.
> Not affiliated with RedotPay Ltd. Affiliate link included where noted.

Use this reference to check card eligibility, budget for issuance and estimate the fees on a purchase or withdrawal.
All dollar amounts below are in USD or USD equivalent.

## Quick Reference: Card Issuance & Code Fields

| Purpose | Where to enter it | Code or link | Observed price or benefit |
| --- | --- | --- | --- |
| Registration referral | Optional Referral Code at account registration | `9g8dp` or [registration invitation (affiliate link)](https://url.hk/i/en/9g8dp) | Eligible $5 spending reward |
| Virtual checkout | Promo Code on the virtual card order | `cardv` | $10 → $8 issuance, saving $2 |
| Physical checkout | Promo Code on the physical card order | `cardp` | $100 → $80 issuance, saving $20 before shipping |
| Official Send promos | Eligible transfer in the Send flow | Campaign-specific | Applies only to transfer fees |

**Stop before paying** if the expected $8 virtual or $80 physical issuance price is missing.
Review any delivery charge and confirm the discounted checkout total before authorizing any non-refundable payment.

The $5 spending reward becomes usable after card activation and expires 30 days after receipt.
Budget for issuance separately. The reward cannot pay that fee.

| Evidence date | What the publisher recorded |
| --- | --- |
| 2026-12-13 | In-app usability of the three codes and the registration invitation |
| 2026-12-13 | Asia checkout prices for eligible virtual and physical card orders |
| 2026-12-02 | Full review of official Help Center rules |
| 2026-12-03 | Individual rechecks for the signup reward, issuance and delivery restrictions, and deposit networks |

[Card checkout evidence](https://docs-redotpay.com/promo-code/) · [Registration and reward](https://docs-redotpay.com/signup/)

## Published Ongoing Card Fees & Illustrative Examples

| Charge | Published basis |
| --- | --- |
| Card management, monthly and annual | No standard charge published |
| Crypto conversion | 1% |
| Transaction outside the card currency | Additional 1.2% |
| Physical-card ATM withdrawal, HKD card | 2% |
| Physical-card ATM withdrawal, USD card | 2% on the first $10,000 per month and 3% on the portion above |
| Selected merchants | 1.5%, minimum $0.50, waived on the first three eligible transactions per card each calendar month |

These examples assume a USD card, a crypto-funded balance and no selected-merchant surcharge.

| Transaction | Calculation | Illustrative fee |
| --- | --- | --- |
| $100 purchase billed in USD | $100 × 1% | $1.00 |
| $100 equivalent purchase billed in another currency | $100 × (1% + 1.2%) | $2.20 |
| $200 ATM withdrawal within the first monthly tier | $200 × 2% | $4.00 plus any ATM operator fee |

[Fee schedule and examples](https://docs-redotpay.com/fees/) · [Official card fees and limits](https://helpcenter.redotpay.com/en/articles/10339271-redotpay-card-fees-limits)

## Country Issuance & Delivery Boundaries

“Unlisted” means the published restriction list does not name that country.
Registration still requires account checks. Issuance depends on residence and billing address, and delivery depends on the actual destination.
Check the [country matrix](./data/country-matrix.csv) for separate registration, virtual issuance and physical delivery fields.

| Country | Registration list | Card issuance list | Physical delivery | Local check |
| --- | --- | --- | --- | --- |
| [Algeria](https://docs-redotpay.com/countries/algeria/) | Unlisted | Unlisted | Unlisted | Law 25-10 restricts virtual-asset activities. |
| [Bangladesh](https://docs-redotpay.com/countries/bangladesh/) | Unlisted | Unlisted | Unlisted | Bangladesh Bank restricts virtual-asset transactions. bKash bars virtual currency merchant payments. |
| [Egypt](https://docs-redotpay.com/countries/egypt/) | Unlisted | Unlisted | Restricted | The central bank cites Law 194 of 2020 in its cryptocurrency warning. |
| [Pakistan](https://docs-redotpay.com/countries/pakistan/) | Unlisted | Unlisted | Unlisted | Verify provider licensing and State Bank conditions for PKR/USDT. |
| [Angola](https://docs-redotpay.com/countries/angola/) | Unlisted | Unlisted | Unlisted | Verify AOA and MULTICAIXA funding options in the app. |
| [Saudi Arabia](https://docs-redotpay.com/countries/saudi-arabia/) | Unlisted | Unlisted | Unlisted | Confirm Saudi billing address acceptance. Check National Address acceptance and shipping charges for physical delivery. Verify SAMA authorization for any SAR funding provider. |
| [Tunisia](https://docs-redotpay.com/countries/tunisia/) | Unlisted | Unlisted | Restricted | Check foreign exchange authorization rules. |
| [India](https://docs-redotpay.com/countries/india/) | Unlisted | Restricted for Indian residents, both virtual and physical | Restricted | RedotPay rejects Indian card billing addresses. |

[Official issuance restrictions](https://helpcenter.redotpay.com/en/articles/14254838-card-issuance-restrictions) · [Official delivery restrictions](https://helpcenter.redotpay.com/en/articles/14255319-card-delivery-restrictions)

The Saudi Arabia guide records its restriction-list and local-source review on 2026-12-11. [SPL National Address](https://splonline.com.sa/en/national-address-1/) · [Saudi Central Bank guidance on provider authorization](https://sama.gov.sa/en-US/Supervision/Pages/unlicensed_activities.aspx)

## Local Fee Estimator CLI

Run with Node.js 18 or later from the repository root. The script reads the checked-in JSON dataset and requires no installation.
Use `--help` for all options or `--json` for structured output.

Estimate one crypto-funded purchase in a currency different from the card currency.

```sh
node scripts/estimate-fee.mjs --card virtual --spend 100 --non-usd
```

Selected output:

```text
Issuance $8.00 | standard $10.00 | code cardv | saved $2.00
Spend fees $2.20 | conversion $1.00 | FX $1.20 | selected merchant $0.00
ATM fee $0.00 | operator fee separate
Issuance + transaction fees $10.20
```

Estimate a physical card at standard price and a $200 withdrawal with no earlier withdrawals this month.

```sh
node scripts/estimate-fee.mjs --card physical --no-promo --atm 200 --card-currency USD
```

Selected output:

```text
Issuance $100.00 | standard $100.00 | code none | saved $0.00
Spend fees $0.00 | conversion $0.00 | FX $0.00 | selected merchant $0.00
ATM fee $4.00 | operator fee separate
Issuance + transaction fees $104.00
```

Use `--selected-merchant` only for a purchase subject to the surcharge after the three monthly waivers.
For an HKD card, enter the cash amount in USD equivalent and choose `--card-currency HKD`.
The total adds issuance and modeled fees. Shipping, funding costs, operator charges, purchase principal and cash withdrawn are excluded.

## Repository Contents & Full Documentation Links

| File | Use |
| --- | --- |
| [Fee and code dataset](./data/fees-and-codes.json) | Prices, rates, field names, evidence dates and official sources |
| [Country matrix](./data/country-matrix.csv) | Compare list status and local constraints across eight markets |
| [Fee estimator](./scripts/estimate-fee.mjs) | Calculate issuance and transaction fees offline |
| [Funding checklist](./docs/funding-checklist.md) | Check transfers, wallets and subscription billing |
| [Promo troubleshooting](./docs/promo-troubleshooting.md) | Diagnose a full-price checkout or a reward-field mix-up |

- [Machine-readable upstream reference](https://docs-redotpay.com/codes.json)
- [USDT funding and deposit minimums](https://docs-redotpay.com/use-cases/binance-p2p-funding/)
- [Apple Pay and Google Wallet compatibility](https://docs-redotpay.com/use-cases/apple-pay-google-pay/)
- [AI subscription billing](https://docs-redotpay.com/use-cases/chatgpt-ai-subscriptions/)
- [Checkout troubleshooting](https://docs-redotpay.com/promo-code-not-working/)
- [Free-card claims and reward limits](https://docs-redotpay.com/free-card-myth/)

## Disclosure & Verification Scope

The publisher maintains this independent reference and identifies the affiliate invitation in the registration row.
RedotPay's published rules cover fees and eligibility. The publisher observed the checkout discounts in the app.
Availability can vary by account, country and future offer. Check the current total in the app before payment.
