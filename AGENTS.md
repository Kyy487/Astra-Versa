# Aturan Proyek

## Backend read-only

- `backend/` sudah berjalan optimal dan TIDAK BOLEH diubah.
- Jangan menambah, mengedit, atau menghapus file di `backend/`, termasuk:
  - `backend/app/`
  - `backend/tests/`
  - `backend/requirements*.txt`
  - `backend/.env`
  - `backend/data/`
  - `backend/streamlit/`
- Jangan mengubah endpoint, schema, konfigurasi, atau perilaku backend.
- Jika ditemukan masalah backend, laporkan dan minta konfirmasi; jangan memperbaikinya langsung.
- Semua pengembangan fitur baru hanya dilakukan di `web/` dan memakai API backend yang sudah ada.
- `backend/.venv/` adalah environment lokal, tidak boleh di-commit.

## Verifikasi frontend

Jalankan dari `web/` setelah perubahan:

```powershell
npm run typecheck
npm run lint
npm run build
```
