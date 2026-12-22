import { useEffect, useMemo, useState } from 'react';
import { analyze } from './rhyme/analyze';
import { VerseEditor } from './components/VerseEditor';
import { RhymeView } from './components/RhymeView';
import { TextNotices } from './components/TextNotices';
import { Landing } from './components/Landing';
import { Privacy } from './components/Privacy';
import { TopBar } from './components/TopBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { checkText } from './rhyme/language';
import { addPronunciation, type Reading } from './rhyme/pronunciation';
import { PATHS, followLink, navigate, parseLocation, type Route } from './routing';

const STORAGE_KEY = 'doryma.verses';

/** Reads the view from the address and rewrites old `#/…` links, trailing slashes and unknown paths in place (spec 007). */
const currentRoute = (): Route => {
  const { pathname, hash, search } = window.location;
  const { route, path } = parseLocation(pathname, hash);
  if (pathname !== path || hash !== '') window.history.replaceState(null, '', path + search);
  return route;
};

const SAMPLE = [
  'Nocą to miasto zasypia jak dziecko',
  'Ja piszę te wersy i płynę tak lekko',
  'W mojej głowie bity, w twojej mowie strach',
  'Wszystko co miałem zostawiłem na schodach',
  'Każdy dzień to walka, każdy krok to próba',
  'Ale wiem, że jutro wstanę i znowu się uda',
  'Ekipa jest ze mną, wezwij nas, gdy trzeba',
  'Bo nikt nam nie dał tego chleba z nieba',
];

function splitIntoVerses(text: string): string[] {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const verses = lines.filter((line, i) => line !== '' || (i > 0 && lines[i - 1] !== ''));
  while (verses.length > 1 && verses[verses.length - 1] === '') verses.pop();
  return verses.length > 0 ? verses : [''];
}

function loadVerses(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown;
    if (Array.isArray(saved) && saved.length > 0 && saved.every((v) => typeof v === 'string')) return saved;
  } catch {}
  return [''];
}

export function App() {
  const [route, setRoute] = useState<Route>(currentRoute);
  const [verses, setVerses] = useState<string[]>(loadVerses);
  const [mode, setMode] = useState<'edit' | 'paste' | 'view'>('edit');
  const [pasted, setPasted] = useState('');
  const [run, setRun] = useState(0);
  const [confirmingClear, setConfirmingClear] = useState(false);
  // A whole song takes a moment to analyze, so it runs only when the rhymes are shown, not on every keystroke.
  const analysis = useMemo(() => (mode === 'view' ? analyze(verses) : null), [mode, verses]);
  const check = useMemo(() => (mode === 'view' ? checkText(verses) : null), [mode, verses]);
  const hasText = verses.some((v) => v.trim().length > 0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(verses));
    } catch {
      // Saving the draft is only a convenience.
    }
  }, [verses]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openApp = () => {
    setMode('edit');
    navigate(PATHS.app);
  };
  const pronounce = (verse: number, reading: Reading, spoken: string) =>
    setVerses((all) => all.map((v, k) => (k === verse ? addPronunciation(v, reading, spoken) : v)));

  const openPaste = () => {
    setPasted(verses.join('\n'));
    setMode('paste');
  };
  const applyPaste = () => {
    setVerses(splitIntoVerses(pasted));
    setMode('edit');
  };

  const showRhymes = () => {
    setRun((r) => r + 1);
    setMode('view');
  };

  if (route !== 'app') {
    return (
      <div className="app">
        <header className="top top-landing">
          <a className="logo" href={PATHS.landing} onClick={followLink} aria-label="DoRyma, strona główna">
            Do<span>Ryma</span>
          </a>
          <button type="button" className="ghost" onClick={openApp}>
            Otwórz aplikację
          </button>
        </header>
        <main>{route === 'privacy' ? <Privacy /> : <Landing onStart={openApp} />}</main>
        <footer className="site-footer">
          <a href={PATHS.privacy} onClick={followLink}>
            Prywatność
          </a>
        </footer>
      </div>
    );
  }

  return (
    <>
      <TopBar
        action={
          mode === 'edit'
            ? { label: 'Wklej tekst', onSelect: openPaste }
            : mode === 'view'
              ? { label: 'Edytuj', onSelect: () => setMode('edit') }
              : undefined
        }
        menu={
          mode === 'edit'
            ? [
                { label: 'Wstaw przykład', onSelect: () => setVerses(SAMPLE) },
                {
                  label: 'Wyczyść tekst…',
                  onSelect: () => setConfirmingClear(true),
                  disabled: !hasText,
                },
              ]
            : []
        }
      />
      <div className="app">
        <main>
          {mode === 'paste' && (
            <section className="paste" aria-label="Wklej tekst">
              <label htmlFor="paste-text" className="hint">
                Wklej cały tekst: każda linia to jeden wers, pusta linia oddziela zwrotki.
              </label>
              <textarea
                id="paste-text"
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                spellCheck={false}
                autoFocus
              />
              <div className="paste-actions">
                <button type="button" className="ghost" onClick={() => setMode('edit')}>
                  Anuluj
                </button>
                <button type="button" className="primary" onClick={applyPaste} disabled={pasted.trim() === ''}>
                  Podziel na wersy
                </button>
              </div>
            </section>
          )}
          {mode === 'edit' && (
            <div className="edit-layout">
              <VerseEditor verses={verses} onChange={setVerses} />
              <ul className="hint tips">
                <li>
                  <strong>Enter</strong> zaczyna nowy wers, pusty wers oddziela zwrotki.
                </li>
                <li>Rymów szukamy w czwórkach wersów i na ich styku.</li>
                <li>
                  Wymowę wpisz w gwiazdkach po wyrazach: <code>power point *pałer pojnt*</code>. Gwiazdki zastępują tyle
                  poprzednich wyrazów, ile same zawierają.
                </li>
                <li>
                  Liczby czytamy automatycznie. Inną wymowę dopisz za liczbą: <code>w 2005 *dwa tysiące piątym*</code>.
                </li>
                <li className="privacy-note">
                  Tekst analizujemy w Twojej przeglądarce. Nie wysyłamy go nigdzie, a szkic zapisuje się tylko na tym
                  urządzeniu.{' '}
                  <a href={PATHS.privacy} onClick={followLink}>
                    Więcej o prywatności
                  </a>
                </li>
              </ul>
            </div>
          )}
          {mode === 'view' && check && <TextNotices check={check} />}
          {mode === 'view' && analysis && <RhymeView key={run} analysis={analysis} onPronounce={pronounce} />}
        </main>

        {confirmingClear && (
          <ConfirmDialog
            title="Wyczyścić cały tekst?"
            text="Usuniesz wszystkie wersy. Tej operacji nie da się cofnąć."
            confirmLabel="Wyczyść"
            onCancel={() => setConfirmingClear(false)}
            onConfirm={() => {
              setVerses(['']);
              setConfirmingClear(false);
            }}
          />
        )}

        <footer className="actions">
          {mode === 'edit' && (
            <button type="button" className="primary" onClick={showRhymes} disabled={!hasText}>
              Pokoloruj rymy
            </button>
          )}
          {mode === 'view' && (
            <>
              <button type="button" className="primary" onClick={() => setRun((r) => r + 1)}>
                Odtwórz animację
              </button>
            </>
          )}
        </footer>
      </div>
    </>
  );
}
