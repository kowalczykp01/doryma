# Interfejs

Dwa widoki: strona startowa i aplikacja z trzema trybami (`App.tsx`). Mobile first, ciemny motyw „złoto na grafit”, interfejs po polsku.

## Nawigacja

| Adres | Widok |
| --- | --- |
| `/` | strona startowa (`Landing`) |
| `/app` | aplikacja: edycja, wklejanie, wynik |
| `/privacy` | strona „Prywatność” (`Privacy`) |

Zwykłe ścieżki, bez `#` (spec 007).

- Wejście na `/` pokazuje stronę startową. Odświeżenie w aplikacji zostawia w aplikacji (edytor).
- Stare linki z `#` (`/#/app`, `/#/prywatnosc`, `/#/`) otwierają ten sam widok, a adres zmienia się na ścieżkę. Ukośnik na końcu (`/app/`) jest usuwany. Nieznana ścieżka pokazuje stronę startową i adres `/`. Te poprawki adresu nie dodają wpisu w historii.
- Linki między widokami to zwykłe `<a href>`: klik zmienia widok bez przeładowania i przewija na górę, Cmd/Ctrl lub środkowy przycisk otwiera nową kartę. Logo prowadzi na stronę startową; Wstecz i Dalej w przeglądarce przełączają widoki.
- Tryb aplikacji (edycja, wklejanie, wynik) nie jest w adresie; po odświeżeniu zawsze edycja.

## Strona „Prywatność”

Widok `/privacy` z tym samym nagłówkiem co strona startowa (logo, **Otwórz aplikację**). Treść (spec 005), prostym językiem: w skrócie, co dzieje się z tekstem, co zapisujemy na urządzeniu i jak to usunąć, brak ciasteczek i narzędzi śledzących między stronami, hosting na Cloudflare Workers i jakie dane techniczne widzi, statystyki odwiedzin (Cloudflare Web Analytics: co jest wysyłane, a co nie; spec 006), zasada aktualizacji przed zmianą zachowania, kontakt (tylko gdy uzupełniona stała `PRIVACY_CONTACT`), data aktualizacji.

- Nigdzie nie piszemy, że tekst „nie jest przetwarzany”: jest, ale tylko lokalnie.
- Stopka z linkiem **Prywatność** jest na stronie startowej i na stronie „Prywatność” (cel 44 px).

## Strona startowa

Kolejne sekcje:

1. **Nagłówek:** logo i przycisk **Otwórz aplikację**.
2. **Hero:** nadtytuł „Rymy wielokrotne w polskim rapie”, tytuł „Zobacz, co się rymuje.”, opis celu aplikacji, przyciski **Pokoloruj swój tekst** (do edytora z zapisanym szkicem) i **Zobacz przykład** (przewija do przykładu i odtwarza animację; nie zmienia szkicu), dopisek „Za darmo, bez konta. Tekst nie opuszcza Twojego urządzenia.”.
3. **Przykład:** animowany wynik analizy czterech wersów (bez legendy), liczony na żywo przez analizator. Tekst jest własny, nie z piosenki (prawa autorskie), i brzmi jak prawdziwa zwrotka: „Nocą piszę, kiedy śpi całe miasto / kawa stygnie, a nad ranem jasno / łapię słowa, zanim zgaśnie światło / nie odpuszczam, chociaż wcale nie łatwo”. Pokazuje rym potrójny przez kilka wyrazów różnych części mowy (`śpi całe miasto ~ nim zgaśnie światło`), rym niedokładny `i` = `y` (`piszę ~ stygnie`), rym podwójny (`ranem jasno`), rym w środku wersu (`łapię`) i rym z luką (`wcale nie łatwo`). Test pilnuje, że analizator nadal tak go koloruje.
4. **Jak to działa:** 3 kroki (wpisz lub wklej, „DoRyma analizuje samogłoski”, kolory i legenda).
5. **Co potrafi:** 6 kart (rymy wielokrotne, niedokładne, wymowa w gwiazdkach, liczby, podpowiedzi, prywatnie i offline). Karta „Prywatnie i offline”: analiza w przeglądarce, tekst nie trafia na żaden serwer, szkic tylko na tym urządzeniu, bez konta, działa offline.
6. **Krotność rymu:** pojedynczy, podwójny, potrójny, każdy z parą wersów pokolorowaną przez analizator (`blok ~ krok`, `mojej głowie ~ twojej mowie`, `damy nowe hity ~ zanim złote płyty`). Test pilnuje, że każda para to jeden rym o tej krotności.
7. **Skąd nazwa?:** jedno zdanie „Nazwa to ukłon w stronę numeru »Do ryma« Dwóch Sławów.” i opcjonalny cytat z utworu (stała `QUOTE` w `Landing.tsx`), wyświetlany z podpisem „Dwa Sławy, »Do ryma«” tylko wtedy, gdy stała nie jest pusta. Cytat wkleja właściciel projektu; tekstu piosenki nie trzymamy w repo bez jego decyzji (prawa autorskie, ADR 0001). Strona nie może sugerować związku aplikacji z zespołem.
8. **Zakończenie:** „Masz tekst? Sprawdź go.” i **Pokoloruj swój tekst**.

## Górny pasek aplikacji (wersja próbna)

Tylko w aplikacji (`/app`); strona startowa ma własny nagłówek. Ten sam pasek na telefonie i desktopie.

- Przyklejony do góry (`position: sticky`), wysokość 56 px plus `safe-area-inset-top`, tło strony i cienka linia pod spodem. Pasek zajmuje całą szerokość okna, a jego zawartość jest wyrównana do kolumny treści (820 px). Zastępuje duże logo z podtytułem (ok. 100 px), więc na telefonie zostaje więcej miejsca na tekst.
- Po lewej mniejsze logo (link do strony startowej, nagłówek `h1`).
- Po prawej jedna akcja jako przycisk i reszta w menu „⋯” (`TopBar`):

| Tryb | Przycisk | Menu „⋯” |
| --- | --- | --- |
| edycja | **Wklej tekst** | **Wstaw przykład**, **Wyczyść tekst…** (nieaktywne, gdy tekst jest pusty) |
| wklejanie | brak | brak |
| wynik | **Edytuj** | brak |

- Menu: przycisk „Więcej akcji” (`aria-haspopup="menu"`, `aria-expanded`), po otwarciu fokus trafia na pierwszą aktywną pozycję, strzałki ↑/↓ przechodzą między pozycjami, Escape i kliknięcie poza menu zamykają je, a fokus wraca na przycisk.
- **Wyczyść tekst…** otwiera okno potwierdzenia (`ConfirmDialog`, natywny `<dialog>` w trybie modalnym): „Wyczyścić cały tekst? Usuniesz wszystkie wersy. Tej operacji nie da się cofnąć.” z przyciskami **Anuluj** (fokus startowy) i **Wyczyść** (kolor `--danger`). Escape i kliknięcie tła anulują; po zamknięciu fokus wraca na przycisk „⋯”.
- Główna akcja trybu zostaje na dole ekranu (zasięg kciuka): **Pokoloruj rymy** w edycji, **Odtwórz animację** w wyniku.

## Układ na szerokich ekranach

Od 1100 px szerokości okna aplikacja (nie strona startowa) ma kolumnę treści 1180 px zamiast 820 px i dwa obszary obok siebie:

| Tryb | Lewa kolumna | Prawa kolumna (360 px, przyklejona przy przewijaniu) |
| --- | --- | --- |
| edycja | wersy | podpowiedzi (na karcie) |
| wynik | pokolorowany tekst | legenda „Rymy” |
| wklejanie | pole tekstowe (do 820 px) | brak |

- Prawa kolumna ma własne przewijanie, gdy jest wyższa niż okno (długa legenda).
- Poniżej 1100 px układ jest jednokolumnowy: podpowiedzi i legenda są pod tekstem.
- Zawartość górnego paska ma tę samą szerokość co kolumna treści, więc logo nie przeskakuje między trybami.

## Tryby aplikacji

### Edycja (domyślny)

- Każdy wers to osobne pole (`VerseEditor`). Numer wersu po lewej, liczba sylab po prawej (z wymowy, P-01).
- **Enter** dzieli wers w miejscu kursora i przechodzi do nowego.
- **Backspace** na początku wersu łączy go z poprzednim; kursor ląduje w miejscu złączenia.
- **↑ / ↓** przechodzą między wersami.
- Wklejenie tekstu z kilkoma liniami w pole wersu dzieli go na wersy w miejscu wklejenia.
- Pusty wers oznacza podział zwrotki.
- Akcje **Wklej tekst**, **Wstaw przykład** i **Wyczyść tekst** są w górnym pasku.
- Placeholder pierwszego wersu: „Wpisz pierwszy wers…” (mieści się w polu na telefonie).
- Przycisk główny: **Pokoloruj rymy** (nieaktywny bez tekstu).
- Podpowiedź pod edytorem to lista pięciu punktów: Enter i puste wersy, czwórki wersów, składnia `power point *pałer pojnt*`, nadpisywanie wymowy liczby `w 2005 *dwa tysiące piątym*` oraz informacja o prywatności („Tekst analizujemy w Twojej przeglądarce. Nie wysyłamy go nigdzie, a szkic zapisuje się tylko na tym urządzeniu.”) z linkiem „Więcej o prywatności”.
- Na ekranach do 480 px kolumny z numerem wersu i liczbą sylab są węższe, żeby pole tekstu było szersze.

### Wklejanie

- Pole tekstowe z całym bieżącym tekstem. Każda linia to wers.
- **Podziel na wersy**: przycina linie, zamienia serie pustych linii na jeden podział zwrotki, usuwa puste linie na końcu.
- **Anuluj** wraca do edycji bez zmian.

### Wynik

- Wersy pojawiają się kolejno, a rymy w każdym wersie zaliczają się jeden po drugim.
  - Opóźnienie wersu: `min(550 ms, 20 s / liczba wersów)`, żeby długi tekst kończył się w ok. 20 s.
  - Opóźnienie kolejnego fragmentu w wersie: 90 ms; wejście wersu 400 ms, rymu 600 ms.
- Podział zwrotki to pusty odstęp.
- **Komunikaty** nad tekstem (`TextNotices`, `role="status"`), nigdy nie blokują wyniku:
  - gdy tekst nie wygląda na polski (L-01): „Ten tekst nie wygląda na polski. DoRyma dzieli sylaby według zasad polskiej wymowy, więc rymy mogą być niedokładne.”;
  - gdy są wyrazy do sprawdzenia (L-02): „Sprawdź wymowę: **flow** (wers 2, wyraz obcy), …” z przykładem adnotacji. Pokazujemy do 8 wyrazów, resztę jako „i N więcej”.
- **Liczby czytane automatycznie** (P-04) mają kropkowane podkreślenie. Liczby z adnotacją użytkownika nie są oznaczane.
  - **Infotip** po najechaniu albo fokusie (Tab, dotknięcie): „Czytane jako „trzysta”. Liczby czytamy automatycznie jako liczebnik główny w mianowniku. Jeśli w tekście brzmią inaczej, dodaj wymowę.” Wyświetla się nad wersem, w jego szerokości, więc nie wychodzi poza ekran.
  - **Ikona ołówka** obok liczby (etykieta „Dodaj wymowę: 300”) otwiera pod wersem pole „Jak brzmi „300” w tym wersie?” z bieżącą wymową, zasadą i przykładami („2 dziewczyny” to „dwie”) oraz **Zapisz** / **Anuluj**.
  - **Zapisz** dopisuje adnotację za liczbą w tekście wersu (P-06), wynik przelicza się od razu, bez ponownej animacji całego tekstu. Pusta, bez liter albo identyczna wymowa niczego nie zmienia.
  - **Escape** albo **Anuluj** zamyka pole, fokus wraca na ikonę.
- **Legenda** „Rymy”: dla każdej grupy kolorowe żetony z układem samogłosek (np. `o-i`), krotność słownie (pojedynczy, podwójny…) z liczbą sylab (np. `3–4 syl.`) i wystąpienia rozdzielone ` / `.
- Na dole: **Odtwórz animację**. Powrót do edycji: **Edytuj** w górnym pasku.

Analiza uruchamia się tylko przy przejściu do wyniku, nie przy każdym naciśnięciu klawisza.

## Stan

- Tekst zapisuje się w `localStorage` (`doryma.verses`) przy każdej zmianie. Brak dostępu do storage (tryb prywatny) nie blokuje aplikacji.

## Design tokens

| Token | Wartość | Użycie |
| --- | --- | --- |
| `--bg` | `#121214` | tło (grafit) |
| `--surface` | `#1c1c21` | pola, karty |
| `--surface-2` | `#2a2a31` | obramowania, infotip |
| `--text` | `#ece6da` | tekst (kremowy) |
| `--muted` | `#9a958a` | podpowiedzi, numery |
| `--accent` | `#f2c14e` | przycisk główny, logo, nadtytuły, ikona ołówka |
| `--accent-hover` | `#f7d072` | przycisk główny i logo po najechaniu |
| `--accent-active` | `#d9a93a` | przycisk główny wciśnięty |
| `--border-hover` | `#45454f` | ramka przycisku po najechaniu i wciśnięciu |
| `--on-accent` | `#1a1608` | tekst na akcencie |
| `--danger` | `#ff7a7a` | przycisk nieodwracalnej akcji (hover `#ff9494`, wciśnięty `#e56565`) |
| `--on-danger` | `#2a0c0c` | tekst na `--danger` (kontrast 7,2:1) |
| `--on-rhyme` | `#121214` | tekst na kolorze rymu |
| `--focus` | `#7dd3fc` | obrys fokusu |
| `--radius` | `12px` | zaokrąglenia |

Kontrast do tła: tekst 15:1, wyciszony 6,3:1 (5,7:1 na `--surface`), akcent 11:1, tekst na akcencie 10,8:1, fokus 11:1.

Kolory rymów: `palette.ts` (K-04), tekst na kolorze rymu jest ciemny (`--on-rhyme`). Kolor tła trafia też do `theme-color`, manifestu PWA i ikony.

## Ikona

Źródło: `public/icon.svg` (kolorowe paski jak pokolorowane rymy na tle `#121214`, zaokrąglone rogi). Z niego są pliki PNG dla przeglądarek i systemów, które nie obsługują ikon SVG (np. Safari pokazywało w karcie samą literę „D”):

| Plik | Rozmiar | Użycie |
| --- | --- | --- |
| `favicon.ico` | 48×48 | karta przeglądarki, domyślne `/favicon.ico` |
| `favicon-32x32.png` | 32×32 | karta przeglądarki |
| `apple-touch-icon.png` | 180×180, bez zaokrągleń | ekran główny iPhone'a i iPada (iOS sam zaokrągla) |
| `pwa-192x192.png`, `pwa-512x512.png` | 192, 512 | manifest PWA (`any`) |
| `maskable-512x512.png` | 512×512, bez zaokrągleń | manifest PWA (`maskable`, Android przycina do swojego kształtu) |

Po zmianie SVG pliki trzeba wygenerować ponownie (macOS): `qlmanage -t -s 1024` renderuje SVG do PNG (dla wersji bez zaokrągleń najpierw usunąć `rx` z tła), `sips -z <rozmiar> <rozmiar>` skaluje, `sips -s format ico` zapisuje `favicon.ico`.

## Stany przycisków

| Stan | Przycisk główny | Przycisk z obramowaniem | Ołówek przy liczbie |
| --- | --- | --- | --- |
| najechanie (tylko `@media (hover: hover)`) | tło `--accent-hover` | tło `--surface`, ramka `--border-hover` | tło `--surface-2`, ramka `--border-hover` |
| wciśnięcie | tło `--accent-active`, skala 0,97 | tło `--surface-2`, ramka `--border-hover`, skala 0,97 | tło `--surface-2`, skala 0,92 |
| fokus z klawiatury | obrys 2 px `--focus` | obrys 2 px `--focus` | obrys 2 px `--focus` |
| nieaktywny | przezroczystość 0,4, bez reakcji na najechanie i wciśnięcie | jak główny | nie dotyczy |

- Przejścia: 140 ms dla koloru tła i ramki, 100 ms dla skali. Przy `prefers-reduced-motion` przejścia i zmiana skali są wyłączone.
- Najechanie działa tylko na urządzeniach ze wskaźnikiem, żeby na telefonie stan nie zostawał po dotknięciu; tam potwierdzeniem dotknięcia jest stan wciśnięcia.
- Kontrast tekstu: 12,2:1 na `--accent-hover`, 8,3:1 na `--accent-active`, 11,5:1 na `--surface-2`.
- Bez cieni i poświat: kolorowe rymy są jedynym mocnym akcentem wizualnym.

## Dostępność

- Cele dotykowe ≥ 44 px, widoczny fokus. Wyjątek: ikona ołówka w tekście ma 28 × 28 px (kontrolka w linii tekstu, WCAG 2.5.8).
- Pola wersów mają etykiety `Wers N`, lista ma etykietę `Wersy`, legenda `Znalezione rymy`.
- `prefers-reduced-motion`: animacje skrócone do 1 ms, bez opóźnień.
- Kolor nie jest jedynym nośnikiem informacji: legenda podaje układ samogłosek i wystąpienia tekstem.

## Otwarte

- **U-01** Wersja angielska interfejsu (i18n) czy tylko polski?
- **U-02** Jasny motyw?
- **U-03** Rozróżnienie fragmentów rymu bez koloru (dla daltonistów), np. podkreślenia lub numery grup.
- ~~**U-04**~~ Rozwiązane w spec 004: infotip pokazuje się też po fokusie i dotknięciu, a pole wymowy zawiera zasadę.
- **U-05** Ikona dodawania wymowy przy wyrazach z podpowiedzi L-02 (`flow`, `2pac`) i przy liczbach z adnotacją, tak jak przy liczbach czytanych automatycznie?
- ~~**U-07**~~ Rozstrzygnięte: **Edytuj** zostaje w górnym pasku, **Wyczyść tekst…** wymaga potwierdzenia.
- ~~**U-08**~~ Zrobione: od 1100 px legenda i podpowiedzi są w drugiej kolumnie (sekcja „Układ na szerokich ekranach”).
- **U-09** Desktop: główna akcja (**Pokoloruj rymy**, **Odtwórz animację**) jest przyklejona w prawym dolnym rogu, daleko od treści. Czy na szerokich ekranach przenieść ją do górnego paska?
- **U-10** Telefon: pole wersu ma jedną linię, więc dłuższy wers nie mieści się na ekranie i trzeba go przewijać w poziomie. Czy zamienić pola na zawijające się (wielowierszowe)?
- **U-06** Czy zapamiętywać tryb aplikacji w adresie (np. `/app/wynik`), żeby odświeżenie zostawiało w wyniku?
