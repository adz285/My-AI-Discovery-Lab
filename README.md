# My AI Discovery Lab

Static HTML and a Vercel Node function serve [My AI Discovery Lab](https://www.myaidiscoverylab.com/). Run `npm ci`, then `npm run dev` on Node 22 or 24. Visit http://127.0.0.1:4187 and use `npm test` for the parser and matching tests. The local server is for development only.

## Web design portfolio

The homepage uses local desktop and mobile images in `assets/work/` so the concept gallery is independent of time-limited outreach routes. Edit the project links and descriptions in `index.html` and the featured order in `assets/studio.js`. The enquiry form uses the existing Formspree inbox. Mock requests when testing.

The original checker is at `/checker.html`. Old links like `/#sample` still open the checker.

## How the shopper test works

- `api/check.js` reads a public HTTPS page. Each hop uses a validated public IPv4 address, a fixed user agent and a bounded response. The function parses initial HTML with parse5 and returns selected fields only. It does not run the target page's scripts.
- `assets/product.js` also runs in the browser for files and pasted data. It reads common Product and ProductGroup JSON-LD structures, graph references and offers. There is a 100-record limit. These checks cover field presence, selected formats and possible conflicts. They cannot verify the seller's claims or determine search rankings.
- `assets/brief.js` applies offer-specific stock, budget and phrase tests. A missing detail is unconfirmed. Inspect the underlying data before relying on a match, including negations, seller, region, units and currency. No exchange-rate assumptions are made.
- `assets/readability.js` separates the presence of eight field groups from a usable offer and the match for one shopping request. A clear core needs a name, individual offer, price, currency, availability and product link without a flagged conflict or incomplete scan. The optional pasted answer check runs locally and looks for a name or product page path. It cannot determine endorsement or ranking.
- `assets/lab.js` drives comparison, before/after edits, exports and the unbranded shopping prompt. The generated fragment is a proposed edit to the existing Product. Avoid creating a second product record.
- Sample listings are fictional. To demonstrate the tool, try the sample, change listing B to UK 9, and preview mesh as the material on A.

## Operations

Deploy through the GitHub branch connected to Vercel. The public URL endpoint needs outbound HTTPS and DNS. Large, restricted or client-rendered pages may need the local import. The per-instance request limit is best effort. Monitor function usage and configure Vercel firewall limits as traffic grows.

Keep the £149 checkout link, Stripe return page, Formspree address and service descriptions in sync. The checkout should return to /success.html. The forms use separate submission_source values. Confirm the buyer's payment directly in Stripe before delivering an audit. A page visit or form value is never proof of payment. Test form delivery with an authorised mailbox. Analytics and ads are off until the visitor opts in under Cookie settings.

Before release, check the mobile menu, both Insights articles, the sample and URL workflows, invalid files, downloads, consent controls and both forms with a mocked response. Verify live checkout details without completing a transaction. The two unlisted /adeel/ pages are separate portfolio demos.
