# Vercel Deploy Fix

Project ini adalah Lovable + TanStack Start, bukan Vite static biasa.

Perubahan yang sudah ditambahkan:

1. `vercel.json`
   - Mengunci install command: `npm install`
   - Mengunci build command: `npm run build`
   - Tidak memakai output directory manual karena Nitro akan membuat `.vercel/output` otomatis saat build di Vercel.

2. `vite.config.ts`
   - Menambahkan Nitro adapter untuk Vercel.
   - Mematikan Cloudflare adapter bawaan Lovable agar tidak konflik saat deploy ke Vercel.

3. `package.json`
   - Menambahkan dependency `nitro`.

4. `.env.example`
   - Template ENV tanpa value rahasia.

Setting Vercel yang disarankan:
- Framework Preset: TanStack Start atau Other
- Root Directory: ./
- Install Command: npm install
- Build Command: npm run build
- Output Directory: kosongkan

Jangan isi Output Directory dengan `dist`, karena build yang benar untuk Vercel akan membuat `.vercel/output`.
