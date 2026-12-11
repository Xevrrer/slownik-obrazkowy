# Mówiś – polsko-angielski słownik obrazkowy

[Otwórz słownik](https://mowis-5lu9gf.128.140.127.9.sslip.io) · [Quiz o kolorach](https://mowis-5lu9gf.128.140.127.9.sslip.io/slownik/kolory-po-angielsku) · [Panel administratora](https://mowis-5lu9gf.128.140.127.9.sslip.io/admin)

Jesteśmy współtwórcami edukacyjnej wersji słownika Mówiś. Przenieśliśmy widoki do komponentów React, połączyliśmy je z własnym API i bazą MySQL oraz dodaliśmy quiz i panel administratora.

Projekt jest forkiem frontendu Mówiś. Za zgodą autora wykorzystaliśmy układ strony, style, logo, ilustracje, nagrania i treści słownika.

Słownik zawiera 517 słówek w 19 kategoriach. Kliknięcie obrazka odtwarza angielską wymowę. Przeglądarka zapamiętuje odsłuchane słowa w `localStorage`.

## Jak działa projekt

1. **Frontend** w Next.js wyświetla kategorie, karty słówek i quiz. Pobiera dane z API przez klienta tRPC.
2. **API** w Next.js obsługuje zapytania tRPC. Korzysta z Prismy, aby odczytać dane z MySQL i sprawdzić odpowiedź w quizie.

| Metoda | Endpoint | Działanie |
| --- | --- | --- |
| GET | [`/api/trpc/kategorie`](https://mowis-5lu9gf.128.140.127.9.sslip.io/api/trpc/kategorie) | Zwraca listę kategorii. |
| GET | [`/api/trpc/slowa`](https://mowis-5lu9gf.128.140.127.9.sslip.io/api/trpc/slowa?input=%7B%22slug%22%3A%22kolory-po-angielsku%22%7D) | Zwraca słówka z wybranej kategorii. |
| POST | `/api/trpc/sprawdz` | Porównuje odpowiedź z polskim tłumaczeniem w bazie. |

Aby zobaczyć komunikację z API, otwórz narzędzia deweloperskie przeglądarki (F12), wybierz zakładkę **Sieć** i wpisz w filtrze `trpc`. Odśwież stronę, wybierz kategorię, kliknij **Zagraj w quiz** i zaznacz odpowiedź. Każda odpowiedź wysyła osobne żądanie POST.

Przykładowa treść żądania POST

```json
{ "id": "colours_red", "odpowiedz": "czerwony" }
```

Odpowiedź API

```json
{ "result": { "data": { "poprawna": true, "tlumaczenie": "czerwony" } } }
```

Kod obsługi zapytań znajduje się w [server/router.ts](server/router.ts), klient tRPC w [app/api.ts](app/api.ts), a modele bazy w [prisma/schema.prisma](prisma/schema.prisma).

## Panel administratora

Po zalogowaniu można wyszukiwać słówka po polsku i angielsku, filtrować je według kategorii, poprawiać tłumaczenia i zmieniać widoczność kart. Przycisk **Przywróć wersję początkową** przywraca domyślne tłumaczenie i widoczność. Zmiany trafiają do MySQL po kliknięciu **Zapisz zmiany**.

API sprawdza uprawnienia dla listy administracyjnej i zapisu. Sesja jednego administratora trwa godzinę. Kończy ją też wylogowanie, kolejne logowanie lub restart serwera.

## Uruchomienie lokalne

Potrzebne są Node.js 24 LTS i MySQL 8.4. Utwórz pustą bazę `slownik`, skopiuj plik `.env.example` do `.env` i uzupełnij `DATABASE_URL` własnymi danymi połączenia.

Aby włączyć panel lokalnie, ustaw własne hasło w zmiennej środowiskowej `ADMIN_PASSWORD`. Login to `admin`. Bez tej zmiennej działa tylko część publiczna.

```sh
npm ci
npm run db:setup
npm run dev
```

Otwórz [localhost:3000](http://localhost:3000). Polecenie `db:setup` generuje klienta Prisma, tworzy tabele i wczytuje [dane słownika](prisma/slownik.json). Ponowne uruchomienie pomija istniejące wpisy.

## Wdrożenie

Na Coolify aplikacja korzysta z [Dockerfile](Dockerfile) i osobnej usługi MySQL. Zmienna `DATABASE_URL` jest potrzebna przy uruchomieniu kontenera. Aplikacja nasłuchuje na porcie 3000.

Licencje fontów [DynaPuff](public/fonts/dynapuff-OFL.txt) i [Quicksand](public/fonts/quicksand-OFL.txt) znajdują się w katalogu `public/fonts`.
