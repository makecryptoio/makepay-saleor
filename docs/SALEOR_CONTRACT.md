# Saleor Contract

## Manifest

The manifest registers two asynchronous transaction webhooks:

- `TRANSACTION_INITIALIZE_SESSION`
- `TRANSACTION_PROCESS_SESSION`

The app requests `HANDLE_PAYMENTS`.

## Initialize Response

The initialize route returns an action-required charge response with:

```json
{
  "result": "CHARGE_ACTION_REQUIRED",
  "pspReference": "payment_123",
  "externalUrl": "https://checkout.makepay.io/pay/example",
  "message": "Redirect the customer to MakePay checkout."
}
```

## Process Response

The process route maps MakePay status to:

- `CHARGE_SUCCESS`
- `CHARGE_FAILURE`
- `CHARGE_ACTION_REQUIRED`

Production deployments should persist MakePay session IDs alongside Saleor transaction IDs.
