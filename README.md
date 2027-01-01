<p align="center">
  <img src="assets/icon.png" width="128" alt="Ikona Tele2Drive">
</p>

<h1 align="center"><b>Tele2Drive-PL</b></h1>

<p align="center">
  <b>Polskie wydanie Tele2Drive – spolszczenie do wersji autorstwa "dimzfrantic".</b>
</p>

<p align="center">
  Zamień Telegram w dysk o nieograniczonej pojemności w systemie Windows.
  Litera dysku w Eksploratorze plików (np. <code>T:</code>), a wszystkie dane
  przechowywane w prywatnym kanale Twojego konta Telegram.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.11.3%20PL-2AABEE?style=for-the-badge" alt="Wersja 0.11.3 PL">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2B2B2B?style=for-the-badge&logo=windows" alt="Windows 10 i 11">
  <img src="https://img.shields.io/badge/UI-Polski-3DFF9A?style=for-the-badge" alt="Polski interfejs">
</p></br>

> **WAŻNE:** To nieoficjalne polskie wydanie – spolszczenie programu Tele2Drive w wersji rozwijanej przez **dimzfrantic**: [GitHub](https://github.com/dimzfrantic/tele2drive). Tele2Drive bazuje na wcześniejszym projekcie Xerife TeleDisco, którego autorem jest **Xerife Tech**. Polskie tłumaczenie nie jest oficjalnym wydaniem żadnego z tych autorów. Projekt nie jest powiązany z Xerife Tech ani z Telegramem.

> **UWAGA:** Wersja beta. Testuj program na plikach, których ewentualną utratę możesz zaakceptować. Nie przechowuj w nim jedynych kopii ważnych danych.


------------------------------------------------------------------------

## Co to jest?

Tele2Drive montuje Telegram jako **dysk w systemie Windows**. Po
zalogowaniu w Eksploratorze plików pojawia się litera dysku, podobnie
jak w przypadku pamięci USB. Możesz normalnie kopiować, otwierać,
zmieniać nazwy i usuwać pliki.

W tle każdy plik staje się wiadomością w prywatnym kanale o nazwie
**Tele2Drive**, który jest automatycznie tworzony na Twoim koncie.

Telegram nie ogranicza łącznej ilości przechowywanych danych, lecz
rozmiar pojedynczego pliku (2 GB). Tele2Drive automatycznie dzieli
większe pliki na części, dlatego z punktu widzenia użytkownika dostępna
jest **nieograniczona przestrzeń bez limitu rozmiaru pliku**.

## Pobieranie

 | Plik | Opis |
|---|---|
| [**Tele2Drive-Public-0.11.3-setup.exe**](https://github.com/milimetr/Tele2Drive-PL/releases/latest/download/Tele2Drive-Public-0.11.3-setup.exe) | Instalator tworzy skrót, umożliwia uruchamianie programu wraz z systemem Windows i instaluje WinFsp. |
| [**Tele2Drive-Public-0.11.3-portable.exe**](https://github.com/milimetr/Tele2Drive-PL/releases/latest/download/Tele2Drive-Public-0.11.3-portable.exe) | Wersja przenośna, niewymagająca instalacji. Dane przechowuje w folderze `Tele2Drive-dados` obok pliku EXE. |

Obie wersje są dostarczane **bez klucza aplikacji Telegram**. Przy
pierwszym uruchomieniu należy wkleić własne wartości `api_id` i
`api_hash`, uzyskane ze strony
[my.telegram.org](https://my.telegram.org) (sekcja *API development
tools*). Więcej informacji znajduje się poniżej w sekcji [Klucz
aplikacji Telegram (api_id /
api_hash)](#klucz-aplikacji-telegram-api_id--api_hash).

Wymagania: Windows 10 lub 11 (64-bitowy) oraz konto Telegram. Jeśli
system Windows wyświetli komunikat „System Windows ochronił ten
komputer", kliknij **Więcej informacji › Uruchom mimo to** (program nie
posiada płatnego certyfikatu podpisu kodu).

**macOS (Apple Silicon):** Program może zamontować ten sam dysk jako folder w Finderze. Kompilację wykonuje się poleceniem `npm run dist:mac`, po umieszczeniu pliku binarnego rclone dla macOS w folderze `vendor/rclone`. Wersja dla Maca nie jest podpisana cyfrowo — przy pierwszym uruchomieniu należy jednorazowo zezwolić na jej otwarcie w Ustawienia systemowe › Prywatność i ochrona. macFUSE nie jest wymagany.

**Linux:** Program może zamontować ten sam dysk jako folder, zazwyczaj `~/Tele2Drive`. Kompilację wykonuje się poleceniem `npm run dist:linux`, po umieszczeniu pliku binarnego rclone dla Linuxa w folderze `vendor/rclone`. Wymagana jest obsługa FUSE (`fuse3` w aktualnych wersjach Mint i Ubuntu).

## Funkcje

-   **Łatwe logowanie:** kod QR (domyślnie) lub numer telefonu; obsługa
    weryfikacji dwuetapowej.
-   **Zapamiętane logowanie:** program loguje się automatycznie po
    uruchomieniu i ponownym uruchomieniu komputera. Bez połączenia z
    internetem ponawia próby, zamiast utracić sesję.
-   **Dysk w Eksploratorze plików:** możliwość wyboru litery dysku i
    automatycznego montowania.
-   **Bezpośrednie wysyłanie, bez zapełniania dysku C:** pliki kopiowane
    na dysk trafiają bezpośrednio do Telegrama, bez tworzenia pełnej
    kopii tymczasowej. Niewielka lokalna pamięć podręczna jest używana
    tylko wtedy, gdy program otwiera plik jednocześnie do odczytu i
    zapisu. Może to działać wolniej, ale zajmuje bardzo mało miejsca.
    Aby przyspieszyć kopiowanie i umożliwić bezpośrednią edycję plików,
    włącz **Opcje › Pamięć podręczna na dysku** i wybierz jej rozmiar
    oraz folder, również na innym dysku.
-   **Własna nazwa dysku:** możesz wybrać nazwę wyświetlaną w
    Eksploratorze plików w ustawieniach **Opcje**.
-   **Opcjonalne szyfrowanie:** po włączeniu w Opcjach każdy plik jest
    szyfrowany na komputerze (AES-256) przed wysłaniem do Telegrama. W
    Telegramie pozostaje tylko zaszyfrowany plik o losowej nazwie ---
    nikt nie może go otworzyć, nawet sam Telegram. Odczyt jest możliwy
    wyłącznie przez Tele2Drive, na Twoim koncie i po podaniu hasła.
    Domyślnie funkcja jest wyłączona.
-   **Harmonogram synchronizacji:** co 5 minut, maksymalnie raz
    dziennie, albo codziennie o wybranej godzinie.
-   **Pliki dowolnego rozmiaru:** automatyczny podział na części o
    rozmiarze do 2 GB.
-   **Przenoszenie, zmiana nazw i kopiowanie bez ponownego wysyłania:**
    zmienia się tylko indeks plików.
-   **Import plików już znajdujących się w Telegramie:** pobieranie
    plików z Zapisanych wiadomości, grup i kanałów. Są porządkowane w
    kategorie: Zdjęcia, Filmy, Muzyka, Dokumenty, Programy, Archiwa i
    Inne --- bez zajmowania dodatkowego miejsca.
-   **Foldery = prywatne kanały:** każdy folder utworzony na dysku staje
    się prywatnym kanałem, a każdy prywatny kanał utworzony w telefonie
    staje się folderem. Synchronizacja działa w obie strony, również
    przy zmianie nazw.
-   **Kilka komputerów:** zaloguj się na innym komputerze na to samo
    konto, a dysk będzie wyglądał tak samo. Zmiany są scalane, zamiast
    powodować nadpisywanie danych z jednego komputera przez drugi.
-   **Szybkie ikony i miniatury:** pamięć podręczna wczytywania o
    wybranym rozmiarze (od wyłączonej do 10 GB) oraz działające w tle
    wstępne ładowanie miniatur zdjęć, filmów, plików PDF, dokumentów i
    ikon programów.
-   **Obszar powiadomień:** zamknięcie okna nie odmontowuje dysku;
    program nadal działa w tle.
-   **Powiadomienie o aktualizacji:** raz dziennie program sprawdza na
    GitHubie, czy dostępna jest nowsza wersja, i wyświetla baner z
    odnośnikiem. Nic nie jest pobierane ani instalowane automatycznie.
-   **Plik dziennika** (`registro.log` w folderze danych) ułatwiający
    diagnozowanie problemów.

## Jak to działa?

``` text
Eksplorator Windows ──► T: (WinFsp + rclone; bezpośrednie wysyłanie, opcjonalna pamięć podręczna na dysku)
                           │ WebDAV na 127.0.0.1 (losowy port + token)
                           ▼
                  wbudowany serwer (src/webdav.js)
                    │ indeks: foldery/pliki → wiadomości (src/index-store.js)
                    ▼
                  Telegram — prywatny kanał "Tele2Drive" (src/telegram.js, GramJS/MTProto)
```

-   Każdy plik staje się wiadomością (dokumentem) w prywatnym kanale;
    pliki większe niż 1,9 GB są dzielone na części po 1900 MiB i
    automatycznie łączone podczas otwierania ich z dysku na komputerze.
    W telefonie te części są widoczne jako osobne pliki i odtwarzana
    może być tylko pierwsza część. Duże pliki otwieraj z dysku na PC.
    Zachowaj oryginalny plik, dopóki nie zniknie z listy transferów.
-   **Wysyłanie strumieniowe:** dane kopiowane przez Windows są wysyłane
    do Telegrama w porcjach po 512 KB, po kilka jednocześnie, bez pliku
    tymczasowego. Plik trafia do indeksu dopiero po potwierdzeniu przez
    Telegram.
-   **Szyfrowanie (opcjonalne):** AES-256-CTR dla każdego pliku z
    losowym kluczem głównym. Indeks przechowuje tylko ten klucz w
    postaci zabezpieczonej hasłem (scrypt + AES-256-GCM); na komputerze
    jest on dodatkowo chroniony przez Windows (DPAPI). Tryb CTR pozwala
    otworzyć dowolny fragment pliku (np. filmu lub miniatury) bez
    pobierania całości.
-   **Indeks** znajduje się w `dados\indice.json`, a także w kanale
    (jako przypięta wiadomość). Na nowym komputerze program odnajduje
    kanał i odtwarza indeks. Przy korzystaniu z dwóch komputerów indeksy
    są scalane metodą trójstronną.
-   **Odczyt na żądanie:** otwarcie filmu nie powoduje pobrania całego
    pliku. Do wyświetlenia ikon i miniatur odczytywany jest tylko
    początek pliku oraz sekcja ikon w plikach `.exe`.
-   **Bezpieczny serwer lokalny:** przyjmuje połączenia wyłącznie
    z adresu `127.0.0.1`. Token dostępu jest generowany ponownie
    przy każdym zamontowaniu dysku.


## Klucz aplikacji Telegram (api_id / api_hash)

Tele2Drive łączy się z **oficjalnym API Telegrama** za pośrednictwem
[GramJS](https://github.com/gram-js/gramjs), czyli tego samego
publicznego API, które Telegram udostępnia twórcom własnych klientów.
Aby z niego korzystać, należy zarejestrować aplikację na stronie
[my.telegram.org](https://my.telegram.org) (sekcja *API development
tools*). Otrzymasz tam dwie wartości:

Wartość   | Opis
----------|---------------------------------------------
`api_id`  | Numer identyfikujący Twoją aplikację Telegram
`api_hash`| Tajny kod powiązany z `api_id`

Klucz można przekazać na dwa sposoby:

1.  **Wbudowany** --- plik `src/chave-api.dat` jest dołączany do
    kompilacji, więc osoba instalująca program musi się tylko zalogować.
    Tak działa wersja osobista.
2.  **Własny** --- *Opcje › Klucz aplikacji Telegram › Użyj własnego
    api_id i api_hash*. Wersja **publiczna** jest dostarczana bez
    klucza, dlatego po uruchomieniu wyświetla ten formularz. Wartość
    `api_hash` jest zapisywana w pliku `config.json`, zaszyfrowana przez
    Windows DPAPI, i po zapisaniu nie jest ponownie wyświetlana. Zmiana
    klucza powoduje wylogowanie użytkownika, ponieważ sesja jest
    przypisana do poprzedniego `api_id`.

**Dlaczego klucza nie ma w tym repozytorium?** Warunki API wymagają, aby
każdy programista zachowywał `api_hash` w tajemnicy. Gdyby był
publiczny, każdy mógłby używać go w innych programach, a nadużycia
mogłyby doprowadzić do zablokowania klucza. Dlatego plik
`src/chave-api.dat` jest wykluczony z repozytorium przez `.gitignore`,
podobnie jak `.apikey.txt`. Jeśli kompilujesz program ze źródeł,
zarejestruj własną aplikację i zapisz klucz:

``` bash
node build/definir-chave.js <api_id> <api_hash>
```

Nigdy nie używaj kluczy oficjalnych klientów Telegrama (Android, iPhone,
Desktop). Jest to niezgodne z warunkami i może doprowadzić do blokady
kont.

> Tele2Drive korzysta z oficjalnego API, ale nie jest programem
> stworzonym przez Telegram ani z nim powiązanym.

## Najczęściej zadawane pytania (FAQ)

**Czy program jest oficjalny? Czy korzystanie z niego jest bezpieczne
dla mojego konta?** Korzysta z oficjalnego API Telegrama i własnego
klucza zarejestrowanego w portalu deweloperskim Telegrama. Nie jest
aplikacją Telegrama, ale łączy się w sposób dozwolony i opisany przez
Telegram.

**Czy program jest darmowy?** Tak. Przestrzeń pochodzi z Twojego konta
Telegram, które jest bezpłatne. Nie jest wymagany Telegram Premium.

**Czy ktoś inny może zobaczyć moje pliki?** Nie. Pliki znajdują się w
prywatnych kanałach Twojego konta i nie mają publicznych odnośników.
Program nie posiada własnego serwera.

**Czy po odinstalowaniu programu stracę pliki?** Nie. Wszystko pozostaje
w Telegramie. Wystarczy ponownie zainstalować program, zalogować się na
to samo konto, a dysk zostanie odtworzony.

**Do czego program się nie nadaje?** Nie jest przeznaczony do plików,
które są stale modyfikowane (np. bazy danych czy zainstalowane gry).
Nadaje się do przechowywania i odczytu zdjęć, filmów, dokumentów,
instalatorów, kursów i kopii zapasowych.

**Dlaczego kopiowanie stało się wolniejsze?** Od wersji 0.10 pliki są
kopiowane **bezpośrednio** do Telegrama, bez przechodzenia przez pamięć
podręczną na dysku C:. Pasek postępu Windows pokazuje rzeczywistą
szybkość wysyłania. Jeśli wolisz szybsze kopiowanie, wybierz **Opcje ›
Pamięć podręczna na dysku**.

**Co się stanie, jeśli zapomnę hasła szyfrowania?** Zaszyfrowanych
plików nie będzie mógł odzyskać nikt. Dlatego szyfrowanie jest
opcjonalne i domyślnie wyłączone. Zapisz hasło w bezpiecznym miejscu.

**Czy WinFsp jest wymagany?** Jest dołączany do instalatora. Bez niego
program przełącza się na natywny tryb Windows, w którym obowiązuje limit
50 MB na plik.

## Kompilacja ze źródeł

Wymagane są **Node.js 20 lub nowszy** oraz system Windows.

``` bash
git clone https://github.com/milimetr/Tele2Drive-PL.git
cd Tele2Drive-PL
npm install
```

1.  **Klucz aplikacji Telegram:** utwórz aplikację na stronie
    [my.telegram.org](https://my.telegram.org) → *API development tools*
    i zapisz swoje `api_id` oraz `api_hash` (zostaną zaszyfrowane w
    pliku `src/chave-api.dat`, którego nie ma w repozytorium):

    ``` bash
    node build/definir-chave.js <api_id> <api_hash>
    ```

2.  **Pliki pomocnicze** w folderze `vendor/` (nie znajdują się w
    repozytorium, ponieważ są plikami binarnymi):

    -   `vendor/rclone.exe` --- [rclone dla Windows
        64-bit](https://rclone.org/downloads/) (MIT)
    -   `vendor/winfsp.msi` --- [WinFsp
        2.x](https://github.com/winfsp/winfsp/releases) (GPLv3 z
        wyjątkiem FLOSS)

3.  Uruchamianie i kompilacja:

    -   `rodar.bat` --- uruchomienie w trybie programistycznym
    -   `npm test` --- zestaw testów (test rzeczywistego dysku wymaga
        zainstalowanego WinFsp)
    -   `npm run dist:personal` --- instalator i wersja portable w
        `dist\` (wbudowany klucz aplikacji)
    -   `npm run dist:public` --- instalator i wersja portable w
        `dist-public\` (bez klucza; użytkownik wpisuje własny)
    -   `npm run dist` --- obie wersje

Skrypty pomocnicze:

| Polecenie | Działanie |
|---|---|
| `node build/verify-asar.js [--public]` | Sprawdza spakowany program: angielski interfejs, kategorie oraz obecność klucza (wersja osobista) lub jego brak (publiczna). |
| `node build/check-wiring.js` | Sprawdza, czy każdy identyfikator elementu używany przez renderer istnieje w HTML. |
| `node build/verify-login-flow.js` | Testuje ekran logowania w Electronie. |
| `npm run clean` | Usuwa pozostałości po electron-builder/NSIS z `%TEMP%` (`-- --all` usuwa również `dist\win-unpacked`). |
| `python3 build/gerar-icone-tele2drive.py` | Ponownie generuje `assets/icon.png` i `assets/icon.ico`. |

Informacje o kompilacji, różnicach względem projektu źródłowego i
znanych ograniczeniach znajdują się w pliku
[PROJECT-NOTES.md](PROJECT-NOTES.md).

## Struktura projektu

| Folder / plik | Opis |
|---|---|
| `main.js`, `preload.js` | Główny proces Electron, obszar powiadomień i bezpieczny most komunikacyjny z interfejsem. |
| `renderer/` | Interfejs programu (HTML, CSS, JS). |
| `src/engine.js` | Łączy wszystkie elementy: logowanie, indeks, serwer, montowanie i synchronizację. |
| `src/telegram.js` | Połączenie z Telegramem (GramJS), wysyłanie i pobieranie części plików oraz pamięć podręczna podglądu. |
| `src/webdav.js` | Lokalny serwer WebDAV używany przez dysk. |
| `src/index-store.js` | Indeks folderów i plików. |
| `src/mount.js` | Montowanie przez rclone + WinFsp (lub `net use`). |
| `src/sync.js`, `src/pastas.js` | Synchronizacja rozmów i mechanizm folderów = prywatnych kanałów. |
| `src/previas.js`, `src/miniaturas.js` | Pamięć podręczna wczytywania oraz wstępne ładowanie ikon i miniatur. |
| `src/cifra.js` | Opcjonalne szyfrowanie plików (magazyn kluczy chroniony hasłem, AES-256). |
| `src/chave-api.js` | Odczyt i zapis wbudowanego klucza aplikacji Telegram. |
| `test/` | Testy automatyczne (`npm test`). |
| `build/` | Generator ikon, skrypt instalatora (WinFsp), zapis klucza i narzędzia weryfikacyjne. |

Ważna zasada dotycząca kodu: w głównym procesie nie wolno używać
`fs.*Sync` na literach dysków. Proces ten sam udostępnia pliki dysku, a
wywołanie synchroniczne zawiesiłoby całą aplikację. Należy używać
`fs.promises`.

## Bezpieczeństwo i prywatność

-   **Każdy korzysta z własnego konta.** Kanał, indeks i sesja pozostają
    na komputerze oraz koncie osoby korzystającej z programu.
-   **Sesja szyfrowana przez Windows** (DPAPI, za pośrednictwem Electron
    `safeStorage`), wraz z kopią zapasową pliku konfiguracji. Jeśli
    zgubisz komputer, zakończ sesję w telefonie w menu Ustawienia ›
    Urządzenia.
-   **Opcjonalne szyfrowanie plików** własnym hasłem --- nawet Telegram
    nie może odczytać ich zawartości.
-   **Program nigdy nie prosi o hasło do konta Telegram**, a jedynie o
    kod logowania lub hasło weryfikacji dwuetapowej, jeśli jest
    włączona.
-   **Brak telemetrii**, brak pośredniczącego serwera zewnętrznego:
    komputer łączy się bezpośrednio z Telegramem.
-   **Wersja beta:** Tele2Drive jest nadal testowany. Nie używaj go jako
    jedynego miejsca przechowywania ważnych plików. Telegram również nie
    został zaprojektowany jako usługa kopii zapasowych --- przechowuj
    niezastąpione dane w więcej niż jednym miejscu.

## Licencja i autorzy

Program można bezpłatnie wykorzystywać prywatnie i w pracy. Szczegóły
znajdują się w plikach [LICENSE](LICENSE) (wersja angielska) oraz
[LICENCA.txt](LICENCA.txt) (oryginalna wersja portugalska, nadrzędna).
Program nie jest powiązany z Telegramem.

Oryginalny projekt **Xerife TeleDisco** © 2026 **Xerife Tech** ·
[youtube.com/@xerifetech](https://www.youtube.com/@xerifetech) ·
[github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco)

Wersja **Tele2Drive** i zmiana nazwy projektu: **dimzfrantic** ·
[github.com/dimzfrantic/tele2drive](https://github.com/dimzfrantic/tele2drive)

Polskie tłumaczenie: nieoficjalne spolszczenie projektu Tele2Drive. **Milimetr** https://github.com/milimetr/Tele2Drive-PL/

Program zbudowano z wykorzystaniem
[Electron](https://www.electronjs.org/),
[GramJS](https://github.com/gram-js/gramjs) (MIT),
[rclone](https://rclone.org/) (MIT) oraz [WinFsp](https://winfsp.dev/)
(GPLv3 z wyjątkiem FLOSS; zobacz `vendor/LICENSE-winfsp.txt`).
