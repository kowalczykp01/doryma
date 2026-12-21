# 0008: CI/CD w GitHub Actions, niepubliczne środowisko UAT i zasada „na main tylko to, co było na uat”

- Status: przyjęta (zastępuje część „Decyzja” ADR 0007 o wdrażaniu przez Workers Builds)
- Data: 2026-12-21

## Kontekst

Po ADR 0007 każdy push na `main` budował i wdrażał aplikację przez Cloudflare Workers Builds (`npm run build`, potem `npx wrangler deploy`). Ten proces miał luki:

- testy (Vitest) nie były uruchamiane przed wdrożeniem; build sprawdzał tylko typy;
- nie było PR-ów ani sprawdzania zmian przed scaleniem; gałąź `main` nie miała ochrony;
- nie było miejsca, w którym można obejrzeć zmianę przed produkcją.

Repozytorium `kowalczykp01/doryma` jest publiczne (w chwili ADR 0007 było prywatne). Jedyną osobą z prawem zapisu i decyzji o zmianach jest właściciel repozytorium. GitHub nie pozwala zatwierdzić własnego PR-a.

## Decyzja

### Gałęzie i środowiska

| Gałąź | Rola | Środowisko GitHub | Adres |
|---|---|---|---|
| `feature/…`, `hotfix/…` | jedna zmiana, tworzona z `main`, usuwana po scaleniu do `main` | brak (tylko CI na PR) | brak |
| `uat` | wersja testowa, zbiera zmiany przed produkcją | `uat` | `uat.doryma.pl` (niepubliczny) |
| `main` | produkcja (prd) | `production` | `doryma.pl` |

Osobnej gałęzi `prd` nie ma: `main` jest produkcją.

### Zasada promocji: na `main` tylko commity, które są już na `uat`

Do `main` nie można scalić commita, który nie został wcześniej scalony do `uat` i wdrożony na UAT. Źródłem PR-a do `main` może być dowolna gałąź, np.:

- `feature/xyz` → `uat` (sprawdzenie na UAT), potem ta sama `feature/xyz` → `main`; tak można wypuścić na produkcję jedną zmianę, gdy na UAT czekają inne;
- `uat` → `main`, gdy wszystko z UAT ma trafić na produkcję naraz.

Hotfix idzie tą samą drogą: `hotfix/xyz` z `main`, PR do `uat`, sprawdzenie, potem `hotfix/xyz` → `main`.

Warunki, które z tego wynikają:

- **Gałęzie zmian tworzymy z `main`**, nie z `uat`. Gałąź utworzona z `uat` niosłaby do `main` wszystkie inne zmiany czekające na UAT (przeszłyby kontrolę, bo są na `uat`, ale trafiłyby na produkcję niezamierzenie).
- **Scalanie tylko przez merge commit** na `uat` i na `main` (bez squash i rebase). Squash albo rebase tworzą nowe commity, więc commity gałęzi zmian nie byłyby na `uat` i kontrola nie mogłaby ich rozpoznać.
- Każdy nowy commit na gałęzi zmian po scaleniu do `uat` (poprawka, rozwiązanie konfliktu z `main`) musi znów trafić do `uat`, zanim gałąź wejdzie do `main`.

### Wdrażanie w GitHub Actions

Jeden workflow `.github/workflows/ci.yml`:

- **`check`** (każdy PR do `uat` lub `main` i każdy push na te gałęzie): `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, na Node z `.nvmrc`. Job nie ma dostępu do sekretów.
- **`promotion-guard`** (PR do `main`): bierze ostatni commit z udanym wdrożeniem w środowisku `uat` (historia wdrożeń GitHub) i przechodzi tylko wtedy, gdy głowa PR-a jest jego przodkiem albo nim samym (`git merge-base --is-ancestor`). Wtedy każdy commit z PR-a jest na `uat` i był wdrożony na UAT.
- **`deploy`** (push na `uat` lub `main`, po udanym `check`): build i `wrangler deploy` przez `cloudflare/wrangler-action`; dla `uat` z `--env uat`. Działa w środowisku GitHub `uat` albo `production`, przez co GitHub zapisuje historię wdrożeń, z której korzysta `promotion-guard`.

Środowisko `production` wymaga zatwierdzenia przez właściciela (*Required reviewers*) przed każdym wdrożeniem na `doryma.pl`; tu GitHub pozwala zatwierdzać własne zmiany.

Sekrety `CLOUDFLARE_API_TOKEN` (szablon „Edit Cloudflare Workers”, tylko to konto i strefa `doryma.pl`) i `CLOUDFLARE_ACCOUNT_ID` są sekretami środowisk `uat` i `production`, nie całego repozytorium, więc job `check` i PR-y z forków ich nie widzą. Workflow nie używa `pull_request_target`.

Cloudflare Workers Builds zostaje odłączone od repozytorium, żeby nie było dwóch wdrożeń.

### UAT: konfiguracja i dostęp

- `wrangler.jsonc`, środowisko `env.uat`: osobny Worker `doryma-uat` z własną domeną `uat.doryma.pl` (Custom domain) i `workers_dev: false`. Konfiguracja plików statycznych jest wspólna z produkcją.
- **UAT nie jest publiczny.** `uat.doryma.pl` jest za Cloudflare Access (Zero Trust, plan darmowy): aplikacja typu *self-hosted* dla tej domeny, polityka „Allow” tylko dla e-maila właściciela, logowanie jednorazowym kodem wysłanym na ten e-mail. Access działa przed Workerem, więc bez zalogowania nie da się pobrać żadnego pliku UAT. Wdrażanie przez API Cloudflare nie przechodzi przez Access.
- Access musi działać, zanim pierwsze wdrożenie utworzy `uat.doryma.pl`.

### Reguły gałęzi (GitHub rulesets)

Dla `main` i `uat`:

- zmiany tylko przez PR; bezpośredni push zablokowany;
- wymagana 1 akceptacja właściciela kodu (`CODEOWNERS`: `* @kowalczykp01`);
- wymagany zielony check `check`; dla `main` także `promotion-guard`;
- dozwolony tylko merge commit;
- zakaz force-push i usuwania gałęzi.

**Wyjątek dla właściciela:** właściciel repozytorium jest na liście wyjątków w trybie „tylko przez PR”. Może scalić swój PR bez akceptacji i bez spełnienia checków („Merge without waiting for requirements to be met”). To zastępuje akceptację własnego PR-a, której GitHub nie pozwala dać. Bezpośredni push na `main` i `uat` zostaje zablokowany także dla niego.

## Konsekwencje

- Kod, który nie przechodzi typów, testów albo buildu, nie trafia na żadne środowisko.
- Na produkcję trafiają tylko commity, które były już wdrożone na UAT; zmiany można wypuszczać pojedynczo.
- Wyjątek właściciela omija wszystkie wymagania PR-a, także `promotion-guard`; GitHub nie pozwala na bypass tylko części reguł. To świadome wyjście awaryjne, nie zwykła droga.
- Każde wdrożenie produkcji czeka na kliknięcie „Approve” w GitHubie.
- Historia `main` i `uat` zawiera merge commity (brak squash). Merge commity scalające do `main` nie są na `uat`; to nie jest różnica w kodzie, o ile scalenie nie miało konfliktów (konflikty rozwiązuje się na gałęzi zmian, co wymusza ponowne przejście przez `uat`).
- `uat` z czasem gromadzi zmiany porzucone albo jeszcze niewydane i może odbiegać od `main`. Odświeżenie `uat` do stanu `main` wymaga force-push, czyli wyjątku właściciela w ustawieniach reguł; robimy to świadomie, gdy na UAT nie czeka nic potrzebnego.
- W GitHubie leży token API Cloudflare (ograniczony do Workers tego konta i strefy `doryma.pl`). Wyciek pozwala podmienić aplikację, ale nie daje dostępu do domeny u rejestratora.
- Wszystko w darmowych planach: Actions w publicznym repozytorium, Workers, Cloudflare Access do 50 osób.
- `uat.doryma.pl` to osobne źródło PWA; instalacja z UAT jest osobną aplikacją na telefonie.
- Zmiany w `CLAUDE.md` i `README.md`: z czego tworzyć gałęzie, gdzie otwierać PR-y, jak scalać.

## Wdrożenie (kolejność)

1. Gałąź `ci-setup` (z `main`): ten ADR, `ci.yml`, `CODEOWNERS`, `env.uat` w `wrangler.jsonc`, opis w `README.md` i `CLAUDE.md`.
2. Właściciel:
   - Cloudflare Access dla `uat.doryma.pl` (przed pierwszym wdrożeniem UAT);
   - token API w Cloudflare;
   - środowiska `uat` i `production` w GitHubie z sekretami; w `production` *Required reviewers*.
3. Gałąź `uat` z `ci-setup` (przed regułami, bo potem push byłby zablokowany). Push uruchamia `check` i pierwsze wdrożenie na `uat.doryma.pl`; sprawdzenie, że bez logowania strona jest niedostępna.
4. Właściciel odłącza Workers Builds. PR `ci-setup` → `main`: sprawdza `check` i `promotion-guard` (commity `ci-setup` są na `uat`). Po scaleniu i „Approve” pierwsze wdrożenie produkcji z GitHub Actions.
5. Rulesets dla `main` i `uat` (przez `gh`, po akceptacji właściciela).
6. Od tej chwili każda zmiana idzie według zasady promocji; gałąź `ci-setup` do usunięcia.
