# Front Desk API v1

Same-origin JSON, single configured agency. Public intake only. No endpoint returns stored customer data.

* GET /api/agency → 200 {name, states, replyBusinessDays}
* POST /api/eligibility with {zip} (five digits) → 200 {eligible, state}. Unknown ZIPs return 422. Nothing is saved.
* GET /api/questions/{type} → 200 {type, version, fields, consent}. Type is builders-risk or business-owners. Fields describe answer keys, labels, numbers, input kinds, options and ownership conditions. Unknown type returns 404.
* POST /api/quotes with {id, type, version, zip, answers, name, contact, referral, consent, referrer} → 201 {reference, submittedAt}. Reuse the same UUID id for retries. Identical retries return 200 with the original receipt, conflicting reuse returns 409. submittedAt is an ISO instant. Consent must equal the displayed wording. Send only active answer keys as strings, dates as YYYY-MM-DD. referral and referrer may be empty strings. referrer is a hostname. Demo contacts only.

Errors return {error}. Malformed or invalid input, inactive answers, stale versions and ineligible submissions return 422. Storage outages return 503. See tests for examples.

## Example request

Send JSON with Content-Type application/json. Generate a new UUID for every new request. Read the version and consent text from the question endpoint. Use the email wording for email contacts and phone wording for phone contacts.

```json
{
  "id": "15337635-15f4-4a28-a5ff-5caf5bbcaa02",
  "type": "business-owners",
  "version": 1,
  "zip": "43035",
  "name": "Taylor Brooks",
  "contact": "taylor@thirdshift.example",
  "referral": "Website",
  "referrer": "",
  "consent": "I agree that Northfield Lane Insurance may contact me by email about this request. Consent isn't a condition of buying.",
  "answers": {
    "business": "Coffee shop with pastries",
    "address": "8790 Sample Plaza, Lewis Center, OH 43035",
    "tenure": "Lease",
    "lease": "Liability required",
    "sales": "380000",
    "employees": "6",
    "area": "1400",
    "claims": "None",
    "needed": "2027-02-01",
    "policy": "None yet"
  }
}
```

For Own, omit lease and provide year and roof. For Builder's Risk use role, address, project, value, construction, start, finish, started and optional lender. The separate Contractor set is unavailable and cannot be submitted. Input strings are trimmed for validation. Text answers are limited to 300 characters. Requests must be under 16,000 characters.
