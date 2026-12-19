# Campaign URL builder

Build a tagged URL for a new campaign. The builder removes old UTM fields and 17 click and email identifiers while keeping other parameters and the fragment.

Download the files together and open [index.html](index.html) in a browser. Calculations run locally. There is no sign-in, analytics script or server. Links to the guides open the author’s website.

## Tools and examples

- [UTM builder](https://umairqudoos.com/tools/utm-builder/) — Paste a page address, fill in the campaign fields and copy a tidy tracking link that carries no stale UTM tags or ad click IDs.

The sample keeps ref=nav and #pricing while removing gclid=abc123 and the previous source. Use this to make new links. Keep the click ID when processing a visitor’s inbound link.

## What happens after a click?

A redirect can lose the first UTM field while the other tags still arrive. [Run the 20-request redirect experiment](experiments/) to compare five ways of building a destination URL across four HTTP status codes. The script and raw results are included.

## Development

Edit the modules in src and run **node build.mjs** with Node 22 or newer. No package installation is required. The generated pages include their JavaScript so they also work from disk.

Created by [Umair Qudoos](https://umairqudoos.com/about/).
