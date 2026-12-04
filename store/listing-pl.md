# Translate Switch - Przełącznik tłumaczenia — opis w Chrome Web Store (polski)

## Summary (≤132 chars)
Tłumaczy tylko wybrany język wbudowanym tłumaczem Chrome na urządzeniu. ⌘K / Ctrl+K włącza i wyłącza; najedź, by zobaczyć oryginał.

## Description
Translate Switch zamienia na stronie tylko zdania w języku obcym na Twój język, a resztę pozostawia bez zmian. Nie przeładowuje ani nie przebudowuje strony; możesz używać wbudowanego tłumacza Chrome na urządzeniu lub opcjonalnego silnika Claude albo Codex CLI.

Naciśnij ⌘K (Mac) / Ctrl+K (Windows), aby włączyć lub wyłączyć tłumaczenie czytanej strony. Gdy przełącznik jest już na stronie, nie trzeba klikać ikony na pasku narzędzi.

Funkcje
- Skrót ⌘K (Mac) / Ctrl+K (Windows) natychmiast włącza i wyłącza tłumaczenie; działa z każdym układem klawiatury.
- (wbudowany silnik) Tłumaczenie na urządzeniu (wbudowany w Chrome interfejs Translator API). Żadna treść strony nie jest wysyłana na serwer.
- W przypadku silnika Claude lub Codex CLI tekst tłumaczonych stron jest wysyłany do Anthropic lub OpenAI przez CLI zainstalowane na tym komputerze, na warunkach tego dostawcy. Przechowywanie i wykorzystanie podlegają jego warunkom i polityce prywatności.
- Przetłumaczony tekst jest wyróżniony jasnym tłem i kropkowanym podkreśleniem; najedź kursorem, aby zobaczyć oryginał i wykryty język.
- Język źródłowy: automatyczne wykrywanie lub stały język. Język docelowy: dowolny z 39 języków obsługiwanych przez Chrome (domyślnie język przeglądarki).
- Włączaj dla poszczególnych witryn albo raz zezwól na wszystkie witryny. Automatyczne tłumaczenie po otwarciu strony działa tylko w witrynach, dla których je ustawisz; w nowej witrynie pojawia się sam przełącznik, a tłumaczenie włączasz skrótem ⌘K / Ctrl+K lub przełącznikiem.
- Przycisk przełącznika można przesuwać i ukrywać; kolor wyróżnienia można zmienić.
- Interfejs dostępny w 40 językach.

Pierwsze użycie (wbudowany silnik)
1. Kliknij ikonę i raz pobierz model tłumaczenia przyciskiem „Pobierz model” (dla każdej pary języków; wspólny dla całego Chrome).
2. Kliknij „Włącz” (lub naciśnij ⌘K / Ctrl+K), aby przetłumaczyć bieżącą stronę. Zezwól na dostęp do witryny, jeśli chcesz, by przełącznik pojawiał się automatycznie przy następnej wizycie.
3. W każdej nowej witrynie Chrome wymaga jednego kliknięcia na stronie przed pierwszym tłumaczeniem; naciśnij przełącznik, gdy pokaże „Kliknij, aby przetłumaczyć”.

Opcjonalna konfiguracja CLI (Mac i Windows)
Zainstaluj własne Claude Code lub Codex CLI, zaloguj się i wybierz je w Opcjach. Zezwól na opcjonalne uprawnienie nativeMessaging, a następnie pobierz i uruchom wskazany instalator hosta. Rozszerzenie nie dystrybuuje CLI ani nie wymaga klucza API. Powrót do wbudowanego silnika usuwa uprawnienie. Aby odinstalować hosta, uruchom instalator Mac z --uninstall lub Windows z -Uninstall.
Sprawdzono z Claude Code 2.1.336 i Codex CLI 0.172.0. Inne wersje mogą zachowywać się inaczej; po zmianie wersji ponownie sprawdź działanie i izolację. Logi hosta zapisują tylko czas, silnik, kod wyjścia i stały typ błędu, bez wyjścia CLI.

Uprawnienia
- storage: zapisuje Twoje ustawienia.
- activeTab, scripting: dołącza przełącznik do karty, w której kliknięto ikonę.
- Opcjonalny dostęp do witryn: tylko do witryn, na które wyraźnie zezwolisz, aby przełącznik mógł pojawić się automatycznie następnym razem.
- Opcjonalne nativeMessaging: wymagane tylko przy wyborze silnika CLI do komunikacji z zainstalowanym lokalnym hostem.

Wymaga Chrome 138 lub nowszego. Jakość tłumaczenia zależy od wybranego silnika.
