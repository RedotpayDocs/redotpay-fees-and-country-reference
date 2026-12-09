# Funding, wallet and subscription checks

## Before a Binance P2P purchase or USDT withdrawal

1. Check local virtual-asset rules, the provider's licensing and permitted payment methods before opening a P2P order. Compare the exchange quote and withdrawal fee.
2. Open **Deposit** in RedotPay. Select USDT and a network the sender also supports. Copy the address and any required memo. Read the minimum credited deposit for that network.
3. Select the same token and network at the sender. Check the destination and the amount that will arrive **after** the withdrawal fee. A wrong network, address or missing required memo can prevent credit.
4. Check this inequality before sending: `withdrawalAmount - senderWithdrawalFee >= RedotPay minimum credited deposit`.
5. Wait for the balance to be credited. Compare its spendable USD value with the card checkout total. Budget separately for purchases, funding costs and physical delivery.

**Illustrative minimum.** Assume the network requires 10 USDT to arrive and the sender charges 1 USDT. Withdrawing 12 gives `12 - 1 = 11 USDT`, which clears the minimum. Withdrawing 10 gives `10 - 1 = 9 USDT`, which falls short. Use the actual minimum and fee shown before sending.

**Issuance budget.** The publisher observed $8 for eligible virtual issuance with `cardv` and $80 for eligible physical issuance with `cardp`, before shipping. Confirm that discounted issuance amount and the full checkout total before authorizing a non-refundable payment.

[Funding walkthrough](https://docs-redotpay.com/use-cases/binance-p2p-funding/) · [RedotPay deposit instructions](https://helpcenter.redotpay.com/en/articles/10339284-how-do-i-deposit-crypto-to-my-redotpay-account) · [RedotPay networks and deposit minimums](https://helpcenter.redotpay.com/en/articles/10693364-supported-cryptocurrencies-networks-minimum-deposits) · [Binance withdrawal FAQ](https://www.binance.com/en/support/faq/detail/85a1c394ac1d489fb0bfac0ef2fceafd)

## Before relying on Apple Pay or Google Wallet

- Before paying issuance, check wallet availability for the device, region and specific RedotPay card type.
- Check whether the wallet can add and verify that card. A successful online purchase does not establish wallet tokenization support.
- After adding the card, test a small payment at a supported terminal. The issuer and terminal still need to authorize the transaction.

[Wallet compatibility checks](https://docs-redotpay.com/use-cases/apple-pay-google-pay/)

## Before paying for ChatGPT Plus, Google AI Pro or another subscription

- For ChatGPT Plus web billing, check both the purchase region and the card's issuing region. OpenAI API credit purchases have separate rules and exclude prepaid cards.
- For Google AI Pro, check country, age and account eligibility and the payment methods available to the Google billing profile.
- Identify who manages billing. App Store and Google Play subscriptions use the store's payment method. Web subscriptions use the merchant's billing settings.
- Check acceptance of the card type, recurring charges and actual billing address. Before renewal, check the available balance and any verification request. Initial acceptance does not guarantee renewal.

Indian residents are ineligible for virtual and physical issuance. RedotPay rejects Indian card billing addresses and restricts physical delivery to India. [India restrictions](https://docs-redotpay.com/countries/india/)

In Bangladesh, check local payment rules before funding an AI subscription. [Bangladesh payment restrictions](https://docs-redotpay.com/countries/bangladesh/)

[Subscription billing checklist](https://docs-redotpay.com/use-cases/chatgpt-ai-subscriptions/)
