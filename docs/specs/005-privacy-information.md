# 005: Informacja o prywatności

- Status: zrealizowana
- Data: 2026-12-15
- Powiązane: N-03, ADR 0001, `ui.md`

## Cel

Osoby piszące teksty wklejają często niepublikowany materiał i mogą się obawiać, że trafi on na cudzy serwer. Aplikacja tego nie robi (ADR 0001, N-03), ale w samym edytorze nie było o tym ani słowa. Chcemy jasno i prawdziwie powiedzieć, co dzieje się z tekstem, oraz mieć stronę „Prywatność” przed wdrożeniem na Cloudflare Pages z własną domeną.

## Historyjka

Jako osoba wklejająca niewydany tekst chcę wiedzieć, że nikt poza mną go nie zobaczy, zanim go wkleję.

## Kryteria akceptacji

1. **W edytorze**, przy podpowiedziach, jest informacja: tekst analizujemy w przeglądarce, nie wysyłamy go nigdzie, szkic zapisuje się tylko na tym urządzeniu, z linkiem „Więcej o prywatności”.
2. **Na stronie startowej** karta „Prywatnie i offline” mówi konkretnie: analiza w przeglądarce, tekst nie trafia na żaden serwer, szkic tylko na tym urządzeniu, bez konta, działa offline.
3. **Strona „Prywatność”** pod `/#/prywatnosc` opisuje po ludzku: co dzieje się z tekstem, co zapisujemy na urządzeniu i jak to usunąć, brak ciasteczek śledzących, konta, reklam i analityki (analitykę dodaje spec 006: strona opisuje statystyki odwiedzin zamiast „brak analityki”), dane techniczne przetwarzane przez hosting (Cloudflare) bez treści tekstu, zasadę aktualizacji przed zmianą zachowania, datę aktualizacji.
4. **Kontakt** w sprawie prywatności wyświetla się tylko, gdy właściciel uzupełni adres (stała `PRIVACY_CONTACT`); przed publicznym wdrożeniem trzeba go uzupełnić.
5. **Link „Prywatność”** jest w stopce strony startowej i strony „Prywatność”.
6. Żaden komunikat nie mówi, że tekst „nie jest przetwarzany”, „100% anonimowo” itp.: tekst jest przetwarzany, tylko lokalnie.

## Decyzje

- Sformułowanie wszędzie to samo: „nie wysyłamy / nie opuszcza urządzenia”, a nie „nie przetwarzamy”.
- Strona „Prywatność” to widok w aplikacji (hash `#/prywatnosc`), bez nowego routera (jak w spec 004). *Od spec 007 adres to `/privacy`.*
- Nazwa domeny nie jest wpisana w treść: strona działa pod każdym adresem.

## Poza zakresem

- Pełna polityka prywatności z podstawami prawnymi RODO: potrzebna, gdy dojdą konta, analityka, reklamy albo baza tekstów. Przed publikacją warto, by obecną treść przejrzała osoba znająca RODO.
- Baner zgody na cookies: aplikacja nie używa ciasteczek ani narzędzi śledzących, więc nie jest potrzebny.

## Zmiany w specyfikacjach

- `architecture.md`: przy N-03 zasada, że zmiana N-03 wymaga zmiany komunikatów o prywatności.
- `ui.md`: strona „Prywatność”, stopka, informacja przy edytorze, nowa treść karty.

## Plan testów

- W przeglądarce: nawigacja `#/prywatnosc`, link w stopce, link z edytora, powrót przyciskiem Wstecz, wygląd na telefonie.
- Ręcznie: brak żądań sieciowych z treścią tekstu (zakładka sieci w narzędziach przeglądarki) po pokolorowaniu tekstu.
