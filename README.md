# Quiz Dadakan

Quiz Next.js dengan halaman pemain (`/`) dan controller (`/admin`). State quiz disimpan di Supabase agar konsisten pada deployment serverless seperti Vercel.

## Persiapan Supabase

1. Buat project Supabase.
2. Buka SQL Editor dan jalankan seluruh isi `supabase/schema.sql`.
3. Dari Supabase Dashboard, salin Project URL dan Secret API key (`sb_secret_...`; legacy `service_role` key juga didukung).
4. Buat `.env.local` berdasarkan `.env.example`, lalu isi nilainya:

```env
SUPABASE_URL=https://project-ref.supabase.co
SUPABASE_SECRET_KEY=secret-key
```

Jangan gunakan awalan `NEXT_PUBLIC_` untuk secret key dan jangan commit `.env.local`.

## Jalankan lokal

```bash
pnpm install
pnpm dev
```

Buka `http://localhost:3000` untuk pemain dan `http://localhost:3000/admin` untuk controller. Project memerlukan Node.js 20.9 atau lebih baru.

## Deploy ke Vercel

1. Push project ke repository Git.
2. Import repository tersebut di Vercel.
3. Di Project Settings → Environment Variables, tambahkan `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` untuk environment deployment.
4. Deploy atau redeploy.
5. Buka URL deployment dan tambahkan `/admin` pada perangkat controller.

## Keamanan

Secret Supabase hanya dipakai oleh Route Handler di server, melewati RLS, dan tidak dikirim ke browser. Namun, halaman `/admin` dan endpoint perubahan state belum memakai autentikasi. Jangan gunakan deployment publik untuk sesi sensitif atau membagikan URL secara terbuka sebelum proteksi akses controller ditambahkan.

## Penyimpanan

`app/api/state/route.js` menggunakan Supabase REST API. Fungsi `update_quiz_state` menggabungkan perubahan JSONB secara atomik. `supabase/schema.sql` membuat tabel, fungsi, dan data awal. Jika konfigurasi/env belum tersedia, UI menampilkan petunjuk error setup.



