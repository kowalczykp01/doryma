# 0008: CI/CD w GitHub Actions, lokalny UAT i zasada „na main tylko to, co było na uat”

- Status: przyjęta (zastępuje część „Decyzja” ADR 0007 o wdrażaniu przez Workers Builds)
- Data: 2026-12-21

## Kontekst

Po ADR 0007 każdy push na `main` budował i wdrażał aplikację przez Cloudflare Workers Builds (`npm run build`, potem `npx wrangler deploy`). Ten proces miał luki:

- testy (Vitest) nie były uruchamiane przed wdrożeniem; build sprawdzał tylko typy;
- nie było PR-ów ani sprawdzania zmian przed scaleniem; gałąź `main` nie miała ochrony;
- nie było etapu, na którym zmianę ogląda się przed produkcją.

Repozytorium `kowalczykp01/doryma` jest publiczne (w chwili ADR 0007 było prywatne). Jedyną osobą z prawem zapisu i decyzji o zmianach jest właściciel repozytorium. GitHub nie pozwala zatwierdzić własnego PR-a.

Rozważany był UAT wdrażany na `uat.doryma.pl` za Cloudflare Access. Odrzucony na razie: Access wymaga karty płatniczej nawet w darmowym planie, a aplikacja jest statyczna i testuje ją tylko właściciel. Do niego można wrócić, gdy dojdą testerzy albo backend.

## Decyzja

### Gałęzie

| Gałąź | Rola | Gdzie działa |
|---|---|---|
| `feature/…`, `hotfix/…` | jedna zmiana, tworzona z `main`, usuwana po scaleniu do `main` | lokalnie |
| `uat` | wersja testowa, zbiera zmiany przed produkcją | **lokalnie** (nie jest nigdzie wdrażana) |
| `main` | produkcja (prd) | `doryma.pl` (środowisko GitHub `production`) |

Osobnej gałęzi `prd` nie ma: `main` jest produkcją.

UAT uruchamia się lokalnie z gałęzi `uat` jako build produkcyjny: `npm ci`, `npm run build`, `npm run preview` (konfiguracja `doryma-uat` w `.claude/launch.json`, opis w `README.md`). Na telefonie w tej samej sieci: `npm run preview -- --host`; przez `http://` z adresem w sieci lokalnej przeglądarka nie rejestruje service workera, więc instalacji PWA i trybu offline nie da się sprawdzić na UAT.

### Zasada promocji: na `main` tylko commity, które są już na `uat`

Do `main` nie można scalić commita, który nie został wcześniej scalony do `uat` (z zielonym CI na `uat`). Źródłem PR-a do `main` może być dowolna gałąź, np.:

- `feature/xyz` → `uat` (sprawdzenie lokalnie na `uat`), potem ta sama `feature/xyz` → `main`; tak można wypuścić na produkcję jedną zmianę, gdy na `uat` czekają inne;
- `uat` → `main`, gdy wszystko z `uat` ma trafić na produkcję naraz.

Hotfix idzie tą samą drogą: `hotfix/xyz` z `main`, PR do `uat`, sprawdzenie, potem `hotfix/xyz` → `main`.

Warunki, które z tego wynikają:

- **Gałęzie zmian tworzymy z `main`**, nie z `uat`. Gałąź utworzona z `uat` niosłaby do `main` wszystkie inne zmiany czekające na `uat` (przeszłyby kontrolę, bo są na `uat`, ale trafiłyby na produkcję niezamierzenie).
- **Scalanie tylko przez merge commit** na `uat` i na `main` (bez squash i rebase). Squash albo rebase tworzą nowe commity, więc commity gałęzi zmian nie byłyby na `uat` i kontrola nie mogłaby ich rozpoznać.
- Każdy nowy commit na gałęzi zmian po scaleniu do `uat` (poprawka, rozwiązanie konfliktu z `main`) musi znów trafić do `uat`, zanim gałąź wejdzie do `main`.

### GitHub Actions

Jeden workflow `.github/workflows/ci.yml`:

- **`check`** (każdy PR do `uat` lub `main` i każdy push na te gałęzie): `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, na Node z `.nvmrc`. Job nie ma dostępu do sekretów.
- **`promotion-guard`** (PR do `main`): przechodzi tylko wtedy, gdy głowa PR-a jest przodkiem aktualnej głowy `uat` albo nią samą (`git merge-base --is-ancestor`) **i** job `check` dla głowy `uat` (push na `uat`) zakończył się sukcesem. Wtedy każdy commit z PR-a jest na `uat`, a `uat` przechodzi testy.
- **`deploy`** (push na `main`, po udanym `check`): `wrangler deploy` przez `cloudflare/wrangler-action` z buildem przetestowanym w `check`. Działa w środowisku GitHub `production`, które wymaga zatwierdzenia przez właściciela (*Required reviewers*) przed każdym wdrożeniem; tu GitHub pozwala zatwierdzać własne zmiany.

Sekrety `CLOUDFLARE_API_TOKEN` (szablon „Edit Cloudflare Workers”, tylko to konto i strefa `doryma.pl`) i `CLOUDFLARE_ACCOUNT_ID` są sekretami środowiska `production`, nie całego repozytorium, więc job `check` i PR-y z forków ich nie widzą. Workflow nie używa `pull_request_target`.

Cloudflare Workers Builds zostaje odłączone od repozytorium, żeby nie było dwóch wdrożeń. `wrangler.jsonc` ma tylko konfigurację produkcji.

### Reguły gałęzi (GitHub rulesets)

Dla `main` i `uat`:

- zmiany tylko przez PR; bezpośredni push zablokowany;
- wymagana 1 akceptacja właściciela kodu (`CODEOWNERS`: `* @kowalczykp01`);
- wymagany zielony check `check`; dla `main` także `promotion-guard`;
- dozwolony tylko merge commit;
- zakaz force-push i usuwania gałęzi.

**Wyjątek dla właściciela:** właściciel repozytorium jest na liście wyjątków w trybie „tylko przez PR”. Może scalić swój PR bez akceptacji i bez spełnienia checków („Merge without waiting for requirements to be met”). To zastępuje akceptację własnego PR-a, której GitHub nie pozwala dać. Bezpośredni push na `main` i `uat` zostaje zablokowany także dla niego.

## Konsekwencje

- Kod, który nie przechodzi typów, testów albo buildu, nie trafia na `uat` ani na produkcję.
- Na produkcję trafiają tylko commity scalone wcześniej do `uat`; zmiany można wypuszczać pojedynczo.
- System pilnuje, że zmiana była na `uat`, ale nie tego, że ktoś ją tam uruchomił i obejrzał: sprawdzenie na lokalnym UAT zależy od dyscypliny właściciela.
- Instalacji PWA, trybu offline, HTTPS, domeny i przekierowań nie da się sprawdzić przed produkcją; sprawdza się je na `doryma.pl` po wdrożeniu.
- Wyjątek właściciela omija wszystkie wymagania PR-a, także `promotion-guard`; GitHub nie pozwala na bypass tylko części reguł. To świadome wyjście awaryjne, nie zwykła droga.
- Każde wdrożenie produkcji czeka na kliknięcie „Approve” w GitHubie.
- Historia `main` i `uat` zawiera merge commity (brak squash). Merge commity scalające do `main` nie są na `uat`; to nie jest różnica w kodzie, o ile scalenie nie miało konfliktów (konflikty rozwiązuje się na gałęzi zmian, co wymusza ponowne przejście przez `uat`).
- `uat` z czasem gromadzi zmiany porzucone albo jeszcze niewydane i może odbiegać od `main`. Odświeżenie `uat` do stanu `main` wymaga force-push, czyli wyjątku właściciela w ustawieniach reguł; robimy to świadomie, gdy na `uat` nie czeka nic potrzebnego.
- W GitHubie leży token API Cloudflare (ograniczony do Workers tego konta i strefy `doryma.pl`). Wyciek pozwala podmienić aplikację, ale nie daje dostępu do domeny u rejestratora.
- Wszystko w darmowych planach: Actions w publicznym repozytorium, Workers.
- Zmiany w `CLAUDE.md` i `README.md`: z czego tworzyć gałęzie, gdzie otwierać PR-y, jak scalać, jak uruchomić UAT lokalnie.

## Wdrożenie (kolejność)

1. Gałąź `ci-setup` (z `main`): ten ADR, `ci.yml`, `CODEOWNERS`, opis w `README.md` i `CLAUDE.md`, konfiguracja `doryma-uat` w `.claude/launch.json`.
2. Właściciel: token API w Cloudflare; środowisko `production` w GitHubie z sekretami i *Required reviewers*.
3. Gałąź `uat` z `ci-setup` (przed regułami, bo potem push byłby zablokowany). Push uruchamia `check` na `uat`.
4. Właściciel odłącza Workers Builds. PR `ci-setup` → `main`: sprawdza `check` i `promotion-guard` (commity `ci-setup` są na `uat`). Po scaleniu i „Approve” pierwsze wdrożenie produkcji z GitHub Actions.
5. Rulesets dla `main` i `uat` (przez `gh`, po akceptacji właściciela).
6. Od tej chwili każda zmiana idzie według zasady promocji; gałąź `ci-setup` do usunięcia.
