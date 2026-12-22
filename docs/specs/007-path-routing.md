# 007: Zwykłe ścieżki zamiast `#` (`/app`, `/privacy`)

- Status: zaakceptowana
- Data: 2026-12-21
- Powiązane: spec 004 (nawigacja przez hash), spec 005, spec 006 (kryterium 3), ADR 0007, ADR 0009, `ui.md`, `architecture.md`

## Cel

Widoki aplikacji mają adresy po `#` (`/#/app`, `/#/prywatnosc`). Cloudflare Web Analytics wysyła adres bez części po `#` (sprawdzone na `doryma.pl` 2026-12-21), więc wszystkie widoki liczą się jako `/` i kryterium 3 spec 006 nie jest spełnione. Statystyki hostingu też nie widzą `#`. Powód wyboru `#` w spec 004 (hosting statyczny bez przekierowań) już nie obowiązuje: Workers zwraca `index.html` dla nieznanych ścieżek (`not_found_handling: single-page-application`, ADR 0007).

## Historyjka

Jako właściciel chcę, żeby każdy widok miał własną ścieżkę, żeby statystyki liczyły stronę startową, aplikację i „Prywatność” osobno, a linki do nich były czytelne.

## Kryteria akceptacji

1. **Gdy** otwieram `/`, `/app` albo `/privacy` (wpisany adres, odświeżenie, link z zewnątrz), **wtedy** widzę odpowiednio stronę startową, aplikację albo stronę „Prywatność”.
2. **Gdy** otwieram ścieżkę z ukośnikiem na końcu (`/app/`, `/privacy/`), **wtedy** widzę ten sam widok, a adres zmienia się na wersję bez ukośnika (bez nowego wpisu w historii).
3. **Gdy** otwieram stary link z `#` (`/#/app`, `/#/prywatnosc`, `/#/`, `/#`), **wtedy** widzę ten sam widok co dotąd, a adres zmienia się na `/app`, `/privacy` albo `/` (bez nowego wpisu w historii).
4. **Gdy** otwieram nieznaną ścieżkę (np. `/xyz`), **wtedy** widzę stronę startową, a adres zmienia się na `/` (bez nowego wpisu w historii).
5. **Gdy** klikam link do innego widoku (logo, **Pokoloruj swój tekst**, **Otwórz aplikację**, „Prywatność”, „Więcej o prywatności”), **wtedy** widok zmienia się bez przeładowania strony, adres zmienia się na ścieżkę widoku, strona przewija się na górę, a **Wstecz** i **Dalej** w przeglądarce przełączają widoki.
6. **Gdy** klikam taki link z klawiszem Ctrl/Cmd albo środkowym przyciskiem, **wtedy** przeglądarka otwiera widok w nowej karcie (linki to zwykłe `<a href="/app">` itd.).
7. **Gdy** aplikacja jest zainstalowana i nie ma internetu, **wtedy** `/app` i `/privacy` otwierają się tak jak `/` (N-02; service worker podaje `index.html` dla nawigacji).
8. **Gdy** przechodzę między widokami na `doryma.pl`, **wtedy** Cloudflare Web Analytics wysyła ścieżkę widoku (`/`, `/app`, `/privacy`), więc w panelu każdy widok jest liczony osobno (spec 006, kryterium 3).
9. Zachowanie aplikacji poza adresami się nie zmienia: tryby edycja/wklejanie/wynik, szkic w pamięci, **Pokoloruj swój tekst** otwiera edytor (spec 004).

## Decyzje

- Ścieżki są po angielsku (`/app`, `/privacy`), jak kod; interfejs zostaje po polsku. Ścieżka `/prywatnosc` nigdy nie była publiczna (wcześniej był tylko `#/prywatnosc`), więc nie potrzebuje przekierowania.
- Nawigacja przez History API (`pushState`, zdarzenie `popstate`), bez biblioteki routera (jak w spec 004: trzy widoki nie uzasadniają zależności).
- Odczyt adresu to czysta funkcja (ścieżka i hash → widok i adres kanoniczny), testowana jednostkowo; komponenty tylko ją wywołują.
- Nieznana ścieżka prowadzi na stronę startową, bez osobnej strony 404: aplikacja ma trzy widoki, a hosting i tak zwraca `index.html`.
- Stare linki z `#` działają bez końca daty (przekierowanie w kodzie kosztuje kilka linijek).
- Start zainstalowanej aplikacji bez zmian: `/` (manifest PWA).
- Tekst strony „Prywatność” bez zmian: zdanie o wysyłaniu „adresu odwiedzanego widoku” staje się dokładne.

## Poza zakresem

- Zapamiętywanie trybu w adresie (np. `/app/wynik`): otwarte pytanie U-06.
- Osobne tytuły i opisy stron dla wyszukiwarek, mapa strony.
- Zmiany w hostingu: `wrangler.jsonc` już zwraca `index.html` dla nieznanych ścieżek.

## Zmiany w specyfikacjach

- `rhyme-spec.md`: brak.
- `ui.md`: tabela adresów (`/`, `/app`, `/privacy`), przekierowania starych linków i nieznanych ścieżek, Wstecz przez historię zamiast hasha; U-06 w nowej formie adresu.
- `architecture.md`: zdanie o nawigacji (ścieżki i History API zamiast hasha, dlaczego), opis `Privacy.tsx`.
- Spec 004 i 005: dopisek, że nawigację przez hash zastępuje spec 007.
- Spec 006: w otwartym pytaniu wynik sprawdzenia (Web Analytics obcina `#`) i odesłanie do spec 007.

## Plan testów

- Testy jednostkowe (`007-…`): `/`, `/app`, `/privacy`; ukośnik na końcu; stare linki `#/app`, `#/prywatnosc`, `#/`, `#`; nieznana ścieżka; ścieżka i hash naraz (wygrywa ścieżka).
- W przeglądarce lokalnie (podgląd buildu): kryteria 1–6, odświeżenie na `/app` i `/privacy`, Wstecz i Dalej, klik z Cmd; offline po instalacji (service worker działa na `localhost`).
- Na `doryma.pl` po wdrożeniu: odświeżenie na `/app` i `/privacy` (hosting), stare linki z `#`, `www.doryma.pl/app` przekierowuje na `doryma.pl/app`, wysyłki Web Analytics z właściwą ścieżką; po kilku minutach widoki osobno w panelu.
- Test PWA na telefonie z `https://doryma.pl` (otwarte od wdrożenia): instalacja, tryb samolotowy, `/app`.

## Otwarte pytania

- Brak.
