# ThePhi Apps

A Play Store-style web storefront featuring **200 playable browser games** and **200 standalone signed Android APKs**.

## Run Locally

```bash
python serve.py 8080
```

Then open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) (or double-click `start-playstore.bat` on Windows).

## Rebuild APKs Locally

1. Generate catalog metadata and 192×192 PNG icons:
   ```bash
   python android-builder/prepare_catalog.py
   ```
2. Compile `MainActivity.java` -> `classes.dex` and create `android-builder/release.jks`, then build all APKs:
   ```bash
   python android-builder/build_apks.py --workers 6
   ```

## Hosting APKs on GitHub Releases

When served on GitHub Pages (`https://<owner>.github.io/<repo>/`), `store/app.js` automatically resolves APK download links to:

`https://github.com/<owner>/<repo>/releases/download/v1.0.0/<slug>.apk`

Upload all APKs from `apks/` to release tag `v1.0.0`:

```bash
set GITHUB_TOKEN=your_token_here
python android-builder/upload_release.py <owner>/<repo> v1.0.0
```
