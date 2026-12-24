#!/bin/bash
# Jalankan aplikasi secara lokal (macOS): klik dua kali file ini.
# Membuka server lokal di http://localhost:8080 — tutup jendela Terminal untuk berhenti.
cd "$(dirname "$0")"
echo "Panel SMS Kode berjalan di: http://localhost:8080"
echo "Tekan Ctrl+C di jendela ini untuk berhenti."
python3 -m http.server 8080
