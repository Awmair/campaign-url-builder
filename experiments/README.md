# How a redirect loses just the first UTM tag

By [Umair Qudoos](https://umairqudoos.com/about/) · 20 December 2026

The landing page has a campaign and a medium, but the source is missing. Before you change the form, look for a second question mark in the redirect.

Suppose the destination already has a query string, `/offer?plan=pro`. A redirect appends the incoming query, including its leading `?`, and sends the visitor here.

```text
/offer?plan=pro?utm_source=weekly&utm_medium=email&utm_campaign=may&gclid=Test%2B42
```

The receiving server sees `plan` as **`pro?utm_source=weekly`**. It gets no separate `utm_source`. The other three fields arrive intact. A test that checks only the click ID would pass.

## What the server received

I ran five ways of constructing the Location header with each of four status codes. The results for 301, 302, 307 and 308 were identical for these GET requests.

| Redirect target | Source | Medium | Campaign | Click ID | Plan |
| --- | --- | --- | --- | --- | --- |
| Path only | Missing | Missing | Missing | Missing | Missing |
| Destination query only | Missing | Missing | Missing | Missing | Correct |
| Original query only | Correct | Correct | Correct | Correct | Missing |
| Second question mark | Missing | Correct | Correct | Correct | Corrupt |
| Merged parameters | Correct | Correct | Correct | Correct | Correct |

Changing the status code alone fixed none of the broken URLs. Only the merged query delivered all five expected values. These are controlled cases chosen to isolate a bug. They say nothing about how often real sites lose conversions.

## Reproduce the 20 requests

Run this from the repository root with Node 22 or newer. The script starts a temporary server on the loopback interface and closes it after the test. It needs no packages or external requests.

```sh
node experiments/redirects.mjs > actual.csv
diff -u experiments/results.csv actual.csv
```

[The script](redirects.mjs) uses the built-in fetch client to follow one redirect. [The CSV](results.csv) records the query the destination received. A 1 means exactly one value matched after decoding. A 0 means missing, duplicated or wrong. The fake click ID decodes to `Test+42`, which also checks that an encoded plus survives. I used Node 22.23.2. Browser storage, ad platforms and CRM imports are outside this test.

## Check your own redirect

Keep the destination path fixed. Parse the query and set only approved parameters. Decide which value wins if a key occurs twice. This example rejects duplicates and keeps the destination plan.

```js
function offerPath(incoming) {
  const target = new URLSearchParams({ plan: 'pro' });
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'gclid']) {
    const values = incoming.searchParams.getAll(key);
    if (values.length === 1 && values[0]) target.set(key, values[0]);
  }
  return '/offer?' + target;
}
```

Use synthetic values and check the final request before testing the form. If the request has all the fields, [trace the values through the form and into the CRM](https://umairqudoos.com/articles/utm-gclid-form-tracking/). Keep an incoming visitor’s permitted click ID for that visit. Remove stale IDs when you prepare a new link for distribution.
