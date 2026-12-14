# Binaré AI Seller — MVP v0.1

## Cel
Pierwszy pilotażowy agent sprzedażowy NEURO LEAGUE OPEN. Użytkownik fotografuje przedmiot; AI opisuje wyłącznie cechy widoczne na zdjęciu i wskazuje niewiadome. Człowiek poprawia dane i zatwierdza każdą dalszą czynność.

## Zaimplementowany zakres
- Responsywny ekran mobilny i desktopowy: `seller-agent.html`.
- Upload JPG/PNG/WebP do 4 MB i podgląd zdjęcia.
- Endpoint `POST /api/seller/analyze` w Cloudflare Worker.
- Analiza obrazu przez OpenAI Responses API, z kluczem wyłącznie po stronie Workera.
- Limit pięciu analiz dziennie na adres IP przez Durable Object.
- Pierwszy przepływ klienta Etsy: tytuł roboczy, kategoria, opis, widoczne cechy, niewiadome, pytania i do 13 propozycji tagów (każdy przycięty do 20 znaków).
- Pole na informacje potwierdzone przez sprzedawcę (np. materiał, wymiary, marka i stan); model ma odróżniać je od obserwacji ze zdjęcia.
- Ręczna edycja, lokalny zapis szkicu i kopiowanie tekstu.

## Granice i bezpieczeństwo
- Analiza nie ustala ceny, autentyczności, marki, wieku, materiału ani wymiarów, jeśli nie są widoczne/potwierdzone.
- Nic nie jest publikowane automatycznie.
- Brak bezpośredniego połączenia z Etsy, publikowania, zamówień, wysyłek, płatności i wypłat. Na tym etapie agent przygotowuje edytowalny szkic Etsy, który sprzedawca może ręcznie przenieść do sklepu.
- Zdjęcie jest przesyłane do dostawcy modelu AI w celu analizy; przed publicznym uruchomieniem trzeba opublikować jasną informację o przetwarzaniu, retencji i prawach użytkownika.
- Limit IP ogranicza nadużycia, ale nie zastępuje uwierzytelniania konta, kontroli kosztów i ochrony produkcyjnej.
- Sekret `OPENAI_API_KEY` musi być skonfigurowany w Cloudflare Worker. Nie dodawać klucza do repozytorium ani przeglądarki.

## Uruchomienie
1. Wdróż zmieniony `worker.js` i istniejący Durable Object `NEURO_BUS`.
2. Ustaw sekret `OPENAI_API_KEY` w Cloudflare Worker.
3. Opublikuj `seller-agent.html` przez istniejący hosting portalu.
4. Otwórz stronę i wpisz rzeczywisty adres Workera HTTPS.
5. Przetestuj błędny format, zbyt duży obraz, brak klucza, limit dzienny i poprawną analizę.

## Następne etapy — nie są jeszcze wykonane
1. Konta sprzedawców i izolacja danych per sklep.
2. Bezpieczne przechowywanie zdjęć i szkiców z kontrolą dostępu oraz retencją.
3. Kalkulacja ceny na podstawie rzeczywistych kosztów, porównywalnych ofert i marży; bez fikcyjnych danych.
4. Rejestracja aplikacji Etsy, OAuth i zgodność z wymaganiami Etsy dla komercyjnego dostępu.
5. Publikacja oferty wyłącznie po wyraźnym zatwierdzeniu sprzedawcy.
6. Zamówienia, wysyłka, raporty i monitoring wypłat przez oficjalne integracje.

## Status
Kod MVP przygotowany w gałęzi `feature/binare-seller-agent-mvp`. Nie oznacza to wdrożenia ani działającego połączenia z Etsy.
