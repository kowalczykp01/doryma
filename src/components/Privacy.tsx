/** E-mail for privacy questions (Cloudflare Email Routing forwards it). Empty: the contact section is hidden. */
const PRIVACY_CONTACT = 'kontakt@doryma.pl';
const UPDATED = '21 grudnia 2026';

/** What happens to the lyrics and visit data, in plain words. Keep it true to N-03 and spec 006. */
export function Privacy() {
  return (
    <article className="privacy">
      <h1>Prywatność</h1>
      <p className="lead">
        DoRyma działa w całości w Twojej przeglądarce. Twojego tekstu nie wysyłamy, nie zapisujemy na serwerze i nie
        mamy do niego dostępu. Nie ma kont ani reklam.
      </p>

      <h2>Co dzieje się z Twoim tekstem</h2>
      <p>
        Podział na sylaby i szukanie rymów odbywa się na Twoim urządzeniu, w kodzie strony. Tekst nie jest nigdzie
        przesyłany, także wtedy, gdy klikasz „Pokoloruj rymy” albo dodajesz wymowę.
      </p>

      <h2>Co zapisujemy na Twoim urządzeniu</h2>
      <ul>
        <li>
          <strong>Szkic tekstu</strong> w pamięci przeglądarki, żeby nie zniknął po odświeżeniu strony. Jest dostępny
          tylko w tej przeglądarce, na tym urządzeniu. Usuniesz go przyciskiem „Wyczyść tekst…” albo czyszcząc dane
          witryny w ustawieniach przeglądarki.
        </li>
        <li>
          <strong>Pliki aplikacji</strong>, jeśli zainstalujesz ją na telefonie lub komputerze, żeby działała bez
          internetu. To kod i grafika strony, nie Twój tekst.
        </li>
      </ul>
      <p>Nie używamy ciasteczek ani narzędzi, które śledzą Cię między stronami.</p>

      <h2>Hosting</h2>
      <p>
        Strona jest hostowana na Cloudflare Workers. Jak każdy serwer, Cloudflare przetwarza techniczne dane połączenia,
        na przykład adres IP, rodzaj przeglądarki i czas wejścia, żeby dostarczyć stronę i chronić ją przed atakami. Te
        dane nie zawierają Twojego tekstu. Więcej w{' '}
        <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">
          polityce prywatności Cloudflare
        </a>
        .
      </p>

      <h2>Statystyki odwiedzin</h2>
      <p>
        Żeby wiedzieć, ile osób korzysta z aplikacji DoRyma, używamy Cloudflare Web Analytics. Przy wejściu na stronę
        i przejściu między widokami (strona startowa, aplikacja, ta strona) przeglądarka wysyła do Cloudflare adres
        odwiedzanego widoku, adres strony, z której do nas trafiasz, rodzaj przeglądarki i urządzenia oraz czas
        ładowania strony. Nie wysyła Twojego tekstu. Narzędzie nie używa ciasteczek i nie zapisuje nic na Twoim
        urządzeniu, a my widzimy tylko zbiorcze liczby, nie pojedyncze osoby. Cloudflare deklaruje, że nie zbiera przy
        tym danych osobowych odwiedzających. Jeśli blokujesz takie skrypty, DoRyma działa tak samo.
      </p>

      <h2>Zmiany</h2>
      <p>
        Jeśli kiedyś dodamy funkcje, które wymagają wysyłania danych (na przykład konto albo zapisywanie tekstów),
        najpierw zaktualizujemy tę stronę.
      </p>

      {PRIVACY_CONTACT && (
        <>
          <h2>Kontakt</h2>
          <p>
            Pytania o prywatność: <a href={`mailto:${PRIVACY_CONTACT}`}>{PRIVACY_CONTACT}</a>
          </p>
        </>
      )}

      <p className="hint">Ostatnia aktualizacja: {UPDATED}.</p>
    </article>
  );
}
