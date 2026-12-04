# Translate Switch - Přepínač překladu — popis v Internetovém obchodě Chrome (čeština)

## Summary (≤132 chars)
Překládá jen zvolený jazyk vestavěným překladačem Chrome přímo v zařízení. ⌘K / Ctrl+K zapne/vypne; najetím myši uvidíte originál.

## Description
Translate Switch nahradí na stránce vaším jazykem jen věty v cizím jazyce a vše ostatní ponechá beze změny. Stránku znovu nenačítá ani nepřekresluje; můžete použít vestavěný překladač Chrome v zařízení nebo volitelný modul Claude či Codex CLI.

Stisknutím ⌘K (Mac) / Ctrl+K (Windows) zapnete nebo vypnete překlad stránky, kterou právě čtete. Jakmile je přepínač na stránce, nemusíte klikat na ikonu na panelu nástrojů.

Funkce
- Zkratka ⌘K (Mac) / Ctrl+K (Windows) okamžitě zapíná a vypíná překlad; funguje s jakýmkoli rozložením klávesnice.
- (vestavěný modul) Překlad přímo v zařízení (vestavěné Translator API v Chrome). Žádný obsah stránky se neodesílá na server.
- Při použití modulu Claude nebo Codex CLI se text překládaných stránek odesílá společnosti Anthropic nebo OpenAI přes CLI nainstalované v tomto počítači podle podmínek poskytovatele. Uchovávání a použití se řídí jeho podmínkami a zásadami ochrany soukromí.
- Přeložený text je zvýrazněn světlým pozadím a tečkovaným podtržením; po najetí myší uvidíte originál i rozpoznaný jazyk.
- Zdrojový jazyk: automatické rozpoznání nebo pevně zvolený jazyk. Cílový jazyk: kterýkoli z 39 jazyků podporovaných v Chrome (výchozí je jazyk prohlížeče).
- Zapněte jej pro jednotlivé weby, nebo jednou povolte všechny weby. Automatický překlad při otevření stránky platí jen pro weby, kde jste jej nastavili; na novém webu se zobrazí přepínač a překlad zapnete zkratkou ⌘K / Ctrl+K nebo přepínačem.
- Přepínač lze přesunout i skrýt; barvu zvýraznění lze nastavit.
- Rozhraní ve 40 jazycích.

První použití (vestavěný modul)
1. Klikněte na ikonu a jednou stáhněte model překladu („Stáhnout model“; jednou pro každou jazykovou dvojici, sdílí se v celém Chrome).
2. Klikněte na „Zapnout“ (nebo stiskněte ⌘K / Ctrl+K) a aktuální stránka se přeloží. Pokud chcete, aby se přepínač při příští návštěvě zobrazil automaticky, povolte přístup k webu.
3. Na každém novém webu Chrome před prvním překladem vyžaduje jedno kliknutí do stránky; stiskněte přepínač, když zobrazí „Kliknutím přeložíte“.

Volitelné nastavení CLI (Mac a Windows)
Nainstalujte si vlastní Claude Code nebo Codex CLI, přihlaste se a vyberte jej v možnostech. Povolte volitelné oprávnění nativeMessaging a stáhněte a spusťte zobrazený instalátor hostitele. Rozšíření nedistribuuje CLI ani nevyžaduje klíč API. Návrat k vestavěnému modulu oprávnění odebere. Hostitele odinstalujete spuštěním instalátoru pro Mac s --uninstall nebo pro Windows s -Uninstall.
Ověřeno s Claude Code 2.1.336 a Codex CLI 0.172.0. Jiné verze se mohou chovat odlišně; po změně verze znovu ověřte funkčnost a izolaci. Protokoly hostitele zaznamenávají jen čas, modul, návratový kód a pevný typ chyby, bez výstupu CLI.

Oprávnění
- storage: ukládá vaše nastavení.
- activeTab, scripting: přidá přepínač na kartu, kde jste klikli na ikonu.
- Volitelný přístup k webům: jen k webům, které výslovně povolíte, aby se přepínač mohl příště zobrazit automaticky.
- Volitelné nativeMessaging: vyžaduje se pouze při výběru modulu CLI pro komunikaci s nainstalovaným místním hostitelem.

Vyžaduje Chrome 138 nebo novější. Kvalita překladu závisí na vybraném modulu.
