# Hush releases

Release downloads and the update feed for Hush, a macOS app for taking a moment.

Hush hasn't had a public release yet. When it does, builds will appear under
[Releases](https://github.com/Mars-den/hush-releases/releases).

## Update feed

The app's Check for Updates reads [`update.json`](update.json):

```json
{ "version": "0.2", "build": 250, "url": "https://github.com/Mars-den/hush-releases/releases", "notes": "" }
```

- `version` and `build` are the newest release's `CFBundleShortVersionString` and `CFBundleVersion`.
- `url` is where the app sends people to download it.
- `notes` is a short line shown with the update.

To announce a release: publish it under Releases, then update `update.json` to match.
