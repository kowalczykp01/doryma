# 0007: Hosting na Cloudflare Workers (static assets)

- Status: przyjęta; wdrażanie przez Workers Builds zastąpione przez 0008 (hosting na Workers obowiązuje)
- Data: 2026-12-15

## Kontekst

Aplikacja to statyczny build Vite (ADR 0001). Rozważane były GitHub Pages, Cloudflare Pages, Netlify, Vercel i własny VPS. Repozytorium jest prywatne, a projekt nie ma budżetu na hosting. Cloudflare oznacza Pages jako rozwiązanie wycofywane (*legacy*) i zaleca dla nowych projektów Workers z obsługą plików statycznych.

## Decyzja

Aplikację hostujemy na Cloudflare Workers jako same pliki statyczne, bez kodu serwerowego. Konfiguracja jest w `wrangler.jsonc` w repo: katalog `dist`, nieznane ścieżki zwracają `index.html` (`single-page-application`). Cloudflare buduje i wdraża automatycznie z gałęzi `main` (Workers Builds): `npm run build`, potem `npx wrangler deploy`. Wersja Node jest w `.nvmrc`. Aplikacja działa pod własną domeną `doryma.pl` (Custom domain Workera, wpisana w `wrangler.jsonc`); adres `*.workers.dev` jest wyłączony (`workers_dev: false`). `www.doryma.pl` przekierowuje 301 na domenę główną regułą w panelu Cloudflare (Redirect Rules), a HTTP na HTTPS opcją „Always Use HTTPS”.

Odrzucone:

- **GitHub Pages:** darmowe tylko dla publicznych repozytoriów; adres z podkatalogiem wymaga zmian w konfiguracji Vite i PWA.
- **Cloudflare Pages:** działa, ale jest wycofywane; nowy projekt trzeba by później migrować.
- **Vercel:** darmowy plan wyklucza użytek komercyjny.
- **Netlify:** limity transferu w darmowym planie.
- **VPS:** koszt i utrzymanie serwera bez potrzeby.

## Konsekwencje

- Hosting za 0 zł, bez limitu transferu dla plików statycznych, użytek komercyjny dozwolony.
- Każdy push na `main` wdraża aplikację; brak osobnego workflow w GitHub Actions.
- Cloudflare widzi dane techniczne połączeń (adres IP, czas), nie treść tekstów (N-03, strona „Prywatność”).
- Gdy dojdzie backend (baza tekstów, `vision.md`), może powstać w tym samym Workerze razem z bazą Cloudflare (D1) albo osobno; to będzie nowy ADR zastępujący 0001.
- Własna domena na Workers wymaga, żeby jej DNS był obsługiwany przez Cloudflare (zmiana serwerów nazw u rejestratora). Domena `doryma.pl` jest zarejestrowana w Hostido, DNS jest w Cloudflare.
- Przekierowanie `www` i „Always Use HTTPS” są ustawione tylko w panelu Cloudflare, nie w repo.
