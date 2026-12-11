# Mówiś – polsko-angielski słownik obrazkowy

[Otwórz słownik](https://mowis-5lu9gf.128.140.127.9.sslip.io) · [Wypróbuj quiz w kategorii „Kolory”](https://mowis-5lu9gf.128.140.127.9.sslip.io/slownik/kolory-po-angielsku)

To edukacyjny fork strony [slownikobrazkowy.pl](https://www.slownikobrazkowy.pl/), przygotowany za zgodą autora. Z opublikowanego frontendu pochodzą układ strony, style, logo, ilustracje, nagrania i treści słownika. Widoki zostały przeniesione do komponentów React. W tym projekcie dodano API, bazę danych i quiz.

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

## Uruchomienie lokalne

Potrzebne są Node.js 24 LTS i MySQL 8.4. Utwórz pustą bazę `slownik`, skopiuj plik `.env.example` do `.env` i uzupełnij `DATABASE_URL` własnymi danymi połączenia.

```sh
npm ci
npm run db:setup
npm run dev
```

Otwórz [localhost:3000](http://localhost:3000). Polecenie `db:setup` generuje klienta Prisma, tworzy tabele i wczytuje [dane słownika](prisma/slownik.json). Ponowne uruchomienie pomija istniejące wpisy.

## Wdrożenie

Na Coolify aplikacja korzysta z [Dockerfile](Dockerfile) i osobnej usługi MySQL. Zmienna `DATABASE_URL` jest potrzebna przy uruchomieniu kontenera. Aplikacja nasłuchuje na porcie 3000.

Licencje fontów [DynaPuff](public/fonts/dynapuff-OFL.txt) i [Quicksand](public/fonts/quicksand-OFL.txt) znajdują się w katalogu `public/fonts`.
