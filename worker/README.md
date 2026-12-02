# Guide generator (Cloudflare Worker)

Powers `create.html`. It takes uploaded class material, asks Claude for a notes / lab / quiz page,
and opens a pull request on this repo. Nothing goes live until the PR is merged.
If the topic matches an existing generator-made guide of the same type, it merges into that guide instead.

## Secrets
- `ANTHROPIC_API_KEY`: Claude API key
- `GITHUB_TOKEN`: fine-grained token, only this repo, **Contents: Read and write** + **Pull requests: Read and write**

## Limits (edit `CONFIG` in src/index.js)
20 new guides a day, 25 waiting for review at once, 5 files / 20 MB per upload. Only requests from
waterloolou.github.io are accepted.
