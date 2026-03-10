# Changelog

## 2026-01-03
- Fix: removed duplicated `<Navbar />` components in `frontend/src/App.jsx` so header renders only once.
- Tests: Ran `pytest` — 2 tests passed.
- Smoke: Verified backend `/api/ping`, register/login, learning-path generation, and adaptive assessment flows.
- Frontend: Built production bundle (`npm run build`) and served at `http://localhost:3001` for manual QA.

Notes:
- Patch file: `frontend/fix-remove-duplicate-navbar.patch` created for applying/committing locally.
- Git not available on this machine; commit must be done locally after installing Git.
