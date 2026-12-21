# 0009: Statystyki odwiedzin przez Cloudflare Web Analytics

- Status: przyjęta
- Data: 2026-12-21

## Kontekst

Właściciel chce wiedzieć, ile osób odwiedza stronę DoRyma, skąd przychodzą i ilu przechodzi ze strony startowej do aplikacji (spec 006). Statystyki hostingu (Cloudflare, strefa `doryma.pl`) pokazują tylko żądania do serwera: widok jest w części adresu po `#`, której przeglądarka nie wysyła, a przejścia między widokami nie wysyłają żądań. Powroty z zainstalowanej PWA często w ogóle nie docierają do serwera.

Ograniczenia: tekst nie może opuszczać urządzenia (N-03); brak własnego backendu (ADR 0001); brak budżetu; strona „Prywatność” obiecuje brak ciasteczek śledzących i aktualizację przed dodaniem statystyk.

## Decyzja

Statystyki zbiera **Cloudflare Web Analytics**, skrypt dodawany ręcznie przez kod aplikacji:

- skrypt `https://static.cloudflareinsights.com/beacon.min.js` z tokenem strony, wysyłający dane na `https://cloudflareinsights.com/cdn-cgi/rum`;
- kod aplikacji dodaje go w chwili uruchomienia **tylko na `doryma.pl`**; lokalnie (dev, UAT, testy) nie ma żadnego żądania do Cloudflare Insights;
- token strony jest w kodzie (nie jest sekretem);
- automatyczne wstrzykiwanie skryptu przez Cloudflare (ustawienie strefy) pozostaje wyłączone;
- strona „Prywatność” zmienia się w tym samym wdrożeniu (spec 006).

Odrzucone:

- **Same statystyki hostingu:** bez widoków po `#`, bez źródeł ruchu; zostają jako uzupełnienie (liczą też osoby z blokerami reklam).
- **Automatyczne wstrzykiwanie przez Cloudflare:** zmiana żyłaby tylko w panelu, poza repozytorium, CI i przeglądem; dokumentacja nie potwierdza działania dla Workers ze statycznymi plikami.
- **Google Analytics:** ciasteczka, profilowanie, wymagany baner zgody; sprzeczne z obietnicą na stronie „Prywatność”.
- **Plausible, Fathom i podobne:** zbliżone pod względem prywatności, ale płatne; kolejny podmiot przetwarzający dane obok Cloudflare.
- **Umami, GoatCounter na własnym serwerze:** wymagają serwera i bazy, czyli backendu (sprzeczne z ADR 0001) i utrzymania.

## Konsekwencje

- Pierwsze żądania do serwera innego niż `doryma.pl`: `static.cloudflareinsights.com` i `cloudflareinsights.com`. Ten sam podmiot co hosting (Cloudflare), więc lista firm przetwarzających dane się nie wydłuża.
- Wysyłane są: adres widoku, adres strony odsyłającej, rodzaj przeglądarki i urządzenia, czasy ładowania. Nie są wysyłane: treść tekstu, parametry `?…` (Cloudflare ich nie zapisuje). N-03 pozostaje spełnione.
- Według dokumentacji: pełne dane przez 7 dni, potem próbka ok. 10%; panel pokazuje 6 miesięcy. Bez własnych zdarzeń i bez UTM.
- Blokery reklam (uBlock, Brave, DuckDuckGo) blokują skrypt: liczby są zaniżone. Statystyki hostingu dają górne oszacowanie.
- Dokumentacja nie mówi wprost, że skrypt nie używa ciasteczek ani pamięci urządzenia, ani że liczy zmiany po `#`. Oba fakty sprawdzamy na `doryma.pl` po wdrożeniu (spec 006, kryteria 3–4); bez spełnienia kryterium 4 skrypt nie zostaje.
- Offline skrypt się nie ładuje i nic nie jest liczone; service worker go nie zapisuje.
- Darmowe, bez limitu dla domen w Cloudflare.

## Wdrożenie

1. Właściciel: Cloudflare → Analytics & Logs → Web Analytics → dodanie strony `doryma.pl`, wybór ręcznej instalacji (JS snippet), przekazanie tokenu; sprawdzenie, że automatyczne wstrzykiwanie jest wyłączone.
2. Gałąź `feature/web-analytics`: test, kod, strona „Prywatność”, `architecture.md`, `ui.md`, dopisek w spec 005.
3. PR do `uat`, sprawdzenie lokalne (brak żądań), PR do `main`, wdrożenie.
4. Sprawdzenie na `doryma.pl` według planu testów spec 006.
