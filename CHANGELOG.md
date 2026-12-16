# Changelog

## [v2026.12.16] - 2026-12-16

- Expanded the country CSV from 8 to 18 markets, including four with restrictions on both card issuance and delivery.
- Added the [merchant and tool index](./docs/merchants-and-tools.md) covering 30 merchants, 10 comparisons, 4 interactive tools and 7 localized hubs.
- Updated the JSON schema to 1.1.0 with tool links, guide hubs and illustrative USDT fees. All recorded verification dates remain unchanged.
- Added offline `--country` lookup, `--usdt-budget` deposit estimates and `--prior-atm-usd` for monthly ATM tiers.
- Added a zero-dependency repository test suite and GitHub Actions checks for pushes to main and pull requests.

## [2026.12.14] - 2026-12-14

- Synced the December 13 in-app usability checks for the three codes and the registration invitation. Asia checkout tests showed $10 → $8 with `cardv` and $100 → $80 with `cardp` for eligible orders, before shipping.
- Added [Saudi Arabia](https://docs-redotpay.com/countries/saudi-arabia/) to the country matrix and README, including National Address, shipping charges and provider authorization checks.

## [2026.12.09] - 2026-12-09

### Added

- Initial public reference release materials aligned with the [fee tables](https://docs-redotpay.com/fees/), including a machine-readable fee dataset, seven-country matrix, funding and troubleshooting checklists, and a zero-dependency Node.js estimator.
- Recorded the publisher's December 9 in-app usability checks for `cardv`, `cardp`, `9g8dp` and the [registration invitation (affiliate link)](https://url.hk/i/en/9g8dp).

## [Baseline] - 2026-12-02 / 2026-12-03

### Recorded

- December 2 Asia checkout observations showed $10 → $8 for eligible virtual issuance and $100 → $80 for eligible physical issuance, before shipping.
- The full official Help Center policy review dates to December 2. The signup reward, issuance restrictions, delivery restrictions and deposit networks were individually rechecked on December 3.
