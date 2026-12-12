# Optional browser smoke test

An end-to-end check that drives a real Chromium browser through the main journeys
(register, search, book, passport, cancel, admin create/delete, mobile layouts)
and saves screenshots.

```powershell
pip install playwright
python -m playwright install chromium
# API on :4000 and web on :5173 must be running on a seeded database
$env:SEED_ADMIN_EMAIL="your-admin-email"; $env:SEED_ADMIN_PASSWORD="your-admin-password"
python e2e/smoke.py
```

It is a convenience script, not part of CI. The Jest suites are the required tests.
