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

## Gift page

[Open Hush](https://mars-den.github.io/hush-releases/). The app creates links
to [the gift page](https://mars-den.github.io/hush-releases/gift/). The gift
travels in the URL fragment. Anyone with the full link can read the note.

Pages publishes only the static files in `site/`. When publishing a stable
release, attach the approved, notarized Mac download as `Hush.zip`. The Pages
workflow enables the download button when that file exists on the latest
stable release. If assets change after publication, run **Publish Hush gift
page** again. The release feed is managed separately.
