# When a code fails at checkout

**Stop before payment if checkout does not visibly show the expected issuance price of $8 for a virtual card or $80 for a physical card.** Check any shipping charge and the final total before authorizing a non-refundable payment.

| What you see | What to check |
| --- | --- |
| Referral Code during registration | The optional registration code is `9g8dp`. Enter a card-order code later at the matching checkout. |
| Full price at virtual checkout | Select a virtual card, enter `cardv` in Promo Code and check whether issuance changes from $10 to $8. |
| Full price at physical checkout | Select a physical card, enter `cardp` in Promo Code and check whether issuance changes from $100 to $80. Shipping is separate. |
| An offer in the Send flow | Send campaigns apply to eligible transfer fees. They cannot reduce card issuance. |
| Matching code entered and full price still displayed | Review the account, residence, billing address and campaign conditions. Check the current offer in the app before committing funds. |

On 2026-12-13, the publisher checked code usability in the app and observed the discounted checkout prices in Asia. A price observed on one account can differ from the price available on another.

[Checkout troubleshooting](https://docs-redotpay.com/promo-code-not-working/) · [Checkout fields and evidence](https://docs-redotpay.com/promo-code/)

## Can the $5 reward pay for a virtual card?

No. Standard virtual issuance costs $10, and the publisher observed $8 with `cardv`. There is no verified permanent free-card promo code.

Eligible users who register with `9g8dp` may receive $5 in spending credit. The reward can be used after card activation, expires 30 days after receipt and cannot pay the issuance fee.

[Free virtual card claims](https://docs-redotpay.com/free-card-myth/) · [Registration and reward rules](https://docs-redotpay.com/signup/)
