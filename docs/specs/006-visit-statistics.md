# 006: Statystyki odwiedzin (Cloudflare Web Analytics)

- Status: zaakceptowana
- Data: 2026-12-21
- Powiązane: N-03, ADR 0001, ADR 0009, spec 005, `ui.md`

## Cel

Właściciel nie wie, ile osób odwiedza stronę DoRyma, skąd przychodzą i ilu z nich przechodzi ze strony startowej do aplikacji. Statystyki hostingu tego nie pokażą: widok (`#/`, `#/app`, `#/prywatnosc`) jest w części adresu po `#`, której przeglądarka nie wysyła do serwera, a przejścia między widokami nie wysyłają żadnego żądania. Potrzebne są zbiorcze statystyki liczone w przeglądarce, bez naruszania obietnicy, że tekst nie opuszcza urządzenia (N-03).

## Historyjka

Jako właściciel aplikacji DoRyma chcę widzieć liczbę odsłon każdego widoku, źródła ruchu i urządzenia, żeby ocenić, czy strona startowa zachęca do wypróbowania aplikacji, bez zbierania danych osobowych i bez dotykania tekstów.

## Kryteria akceptacji

1. **Gdy** strona działa pod adresem `doryma.pl`, **wtedy** ładuje skrypt Cloudflare Web Analytics (`static.cloudflareinsights.com/beacon.min.js`) z tokenem strony.
2. **Gdy** strona działa pod innym adresem (`localhost` w `npm run dev`, lokalny UAT przez `npm run preview`, testy, dowolna kopia), **wtedy** skrypt się nie ładuje i nie ma żadnego żądania do `cloudflareinsights.com`.
3. **Gdy** wchodzę na `doryma.pl` i przechodzę między widokami (strona startowa, aplikacja, „Prywatność”), **wtedy** w panelu Web Analytics każdy widok jest liczony osobno.
4. **Gdy** skrypt działa, **wtedy** nie zapisuje ciasteczek ani niczego w `localStorage`, `sessionStorage` i IndexedDB (sprawdzone w narzędziach przeglądarki na `doryma.pl`).
5. **Gdy** koloruję tekst i dodaję wymowę, **wtedy** żadne żądanie do Cloudflare nie zawiera treści tekstu (sprawdzone w zakładce sieci). Treść tekstu nigdy nie trafia do adresu strony.
6. **Gdy** skrypt jest zablokowany (bloker reklam) albo nie ma internetu, **wtedy** aplikacja działa tak samo, bez komunikatów o błędzie; tryb offline (N-02) działa, a service worker nie zapisuje skryptu statystyk.
7. **Strona „Prywatność”** zmienia się razem ze skryptem, w tym samym wdrożeniu, na treść z sekcji „Nowa treść strony »Prywatność«”; data aktualizacji to dzień wdrożenia.
8. Karta „Prywatnie i offline” na stronie startowej i informacja przy edytorze zostają bez zmian, bo nadal są prawdziwe (mówią o tekście, nie o odwiedzinach).

## Nowa treść strony „Prywatność”

Zmienione fragmenty (reszta bez zmian):

- **Wstęp:** „DoRyma działa w całości w Twojej przeglądarce. Twojego tekstu nie wysyłamy, nie zapisujemy na serwerze i nie mamy do niego dostępu. Nie ma kont ani reklam.”
- **Koniec sekcji „Co zapisujemy na Twoim urządzeniu”:** „Nie używamy ciasteczek ani narzędzi, które śledzą Cię między stronami.”
- **Nowa sekcja „Statystyki odwiedzin”** (po „Hosting”):
  „Żeby wiedzieć, ile osób korzysta z aplikacji DoRyma, używamy Cloudflare Web Analytics. Przy wejściu na stronę i przejściu między widokami (strona startowa, aplikacja, ta strona) przeglądarka wysyła do Cloudflare adres odwiedzanego widoku, adres strony, z której do nas trafiasz, rodzaj przeglądarki i urządzenia oraz czas ładowania strony. Nie wysyła Twojego tekstu. Narzędzie nie używa ciasteczek i nie zapisuje nic na Twoim urządzeniu, a my widzimy tylko zbiorcze liczby, nie pojedyncze osoby. Cloudflare deklaruje, że nie zbiera przy tym danych osobowych odwiedzających. Jeśli blokujesz takie skrypty, DoRyma działa tak samo.”
- **Sekcja „Zmiany”:** „Jeśli kiedyś dodamy funkcje, które wymagają wysyłania danych (na przykład konto albo zapisywanie tekstów), najpierw zaktualizujemy tę stronę.”

## Decyzje

- Skrypt dodaje kod aplikacji w chwili uruchomienia, tylko gdy `location.hostname` to `doryma.pl` (kryteria 1–2). Lista dozwolonych adresów jest w kodzie, a nie w zmiennej środowiskowej: nie ma czego konfigurować w CI.
- Token strony Web Analytics jest w kodzie. To nie sekret: i tak trafia do każdej przeglądarki.
- Bez własnych zdarzeń (np. „kliknięto Pokoloruj rymy”): Web Analytics ich nie obsługuje.
- Bez banera zgody: skrypt nie używa ciasteczek ani pamięci urządzenia (kryterium 4). Jeśli kryterium 4 nie będzie spełnione, skrypt nie zostaje we wdrożeniu, dopóki nie zdecydujemy inaczej.

## Poza zakresem

- Zwykłe ścieżki zamiast `#` (`/app`, `/privacy`): osobna decyzja.
- Automatyczne wstrzykiwanie skryptu przez Cloudflare (ustawienie w panelu): odrzucone w ADR 0009; ma zostać wyłączone.
- Pełna polityka prywatności z podstawami prawnymi RODO (jak w spec 005). Przed publicznym ogłoszeniem warto, by treść przejrzała osoba znająca RODO i przepisy o ciasteczkach.
- Statystyki dla UAT i środowisk lokalnych.

## Zmiany w specyfikacjach

- `rhyme-spec.md`: brak.
- `architecture.md`: przy N-03 dopisek, że jedyne żądanie do zewnętrznego serwera poza hostingiem to Cloudflare Web Analytics na `doryma.pl`, bez treści tekstu; moduł statystyk w opisie struktury.
- `ui.md`: opis strony „Prywatność” (nowa sekcja „Statystyki odwiedzin”, bez „brak analityki”).
- Spec 005: dopisek, że „brak analityki” zastępuje spec 006.
- Nowy ADR 0009.

## Plan testów

- Test jednostkowy: decyzja o załadowaniu skryptu dla `doryma.pl` (tak) oraz `localhost`, `127.0.0.1`, `www.doryma.pl`, `uat.doryma.pl`, `doryma.pl.example.com` (nie).
- Lokalnie (`npm run preview`): w zakładce sieci brak żądań do `cloudflareinsights.com`.
- Na `doryma.pl` po wdrożeniu: skrypt się ładuje; po przejściu między widokami w zakładce sieci widać kolejne wysyłki; brak ciasteczek i wpisów w pamięci; brak treści tekstu w wysyłkach; w panelu Web Analytics odsłony `/`, `/#/app`, `/#/prywatnosc` (może potrwać kilka minut).
- Z blokerem reklam i w trybie samolotowym (PWA): aplikacja działa.

## Otwarte pytania

- Czy Web Analytics liczy zmiany po `#` jako osobne widoki? Dokumentacja tego nie mówi. Jeśli nie (kryterium 3), do wyboru: zwykłe ścieżki zamiast `#` albo zostawienie samych odsłon wejściowych.
  - **Odpowiedź (sprawdzone na `doryma.pl` 2026-12-21):** nie. Skrypt wysyła każdą zmianę widoku, ale z adresem bez części po `#` (`https://doryma.pl/`). Rozwiązanie: zwykłe ścieżki, spec 007.
