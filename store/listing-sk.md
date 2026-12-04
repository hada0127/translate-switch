# Translate Switch - Prepínač prekladu — záznam v Internetovom obchode Chrome (slovenčina)

## Summary (≤132 chars)
Prekladá len zvolený jazyk vstavaným prekladačom Chrome priamo v zariadení. ⌘K / Ctrl+K zapína a vypína; ukázaním vidíte originál.

## Description
Translate Switch nahradí na stránke iba vety v cudzom jazyku vaším jazykom a všetko ostatné ponechá bez zmeny. Stránku znova nenačítava ani neprekresľuje; môžete použiť vstavaný prekladač Chrome v zariadení alebo voliteľný modul Claude či Codex CLI.

Stlačením ⌘K (Mac) / Ctrl+K (Windows) zapnete alebo vypnete preklad stránky, ktorú práve čítate. Keď je prepínač na stránke, nemusíte klikať na ikonu na paneli nástrojov.

Funkcie
- Skratka ⌘K (Mac) / Ctrl+K (Windows) okamžite zapína a vypína preklad; funguje s akýmkoľvek rozložením klávesnice.
- (vstavaný modul) Preklad v zariadení (vstavané rozhranie Translator API v Chrome). Na server sa neodosiela žiadny obsah stránky.
- Pri použití modulu Claude alebo Codex CLI sa text prekladaných stránok odosiela spoločnosti Anthropic alebo OpenAI cez CLI nainštalované v tomto počítači podľa podmienok poskytovateľa. Uchovávanie a používanie sa riadi jeho podmienkami a zásadami ochrany súkromia.
- Preložený text je zvýraznený svetlým pozadím a bodkovaným podčiarknutím; ukázaním myšou zobrazíte originál a rozpoznaný jazyk.
- Zdrojový jazyk: automatické rozpoznanie alebo pevne zvolený jazyk. Cieľový jazyk: ktorýkoľvek z 39 jazykov podporovaných prehliadačom Chrome (predvolene jazyk prehliadača).
- Zapnite ho pre jednotlivé weby alebo raz povoľte všetky weby. Automatický preklad pri otvorení stránky platí len pre weby, kde ho nastavíte; na novom webe sa zobrazí len prepínač a preklad zapnete skratkou ⌘K / Ctrl+K alebo prepínačom.
- Tlačidlo prepínača možno presúvať a skryť; farbu zvýraznenia možno nastaviť.
- Rozhranie v 40 jazykoch.

Prvé použitie (vstavaný modul)
1. Kliknite na ikonu a raz stiahnite model prekladu tlačidlom „Stiahnuť model“ (pre každú jazykovú dvojicu; zdieľaný v celom Chrome).
2. Kliknite na „Zapnúť“ (alebo stlačte ⌘K / Ctrl+K) a aktuálna stránka sa preloží. Ak chcete, aby sa prepínač pri ďalšej návšteve zobrazil automaticky, povoľte prístup k webu.
3. Na každom novom webe Chrome pred prvým prekladom vyžaduje jedno kliknutie na stránku; keď prepínač zobrazí „Kliknutím preložíte“, stlačte ho.

Voliteľné nastavenie CLI (Mac a Windows)
Nainštalujte si vlastné Claude Code alebo Codex CLI, prihláste sa a vyberte ho v možnostiach. Povoľte voliteľné oprávnenie nativeMessaging a stiahnite a spustite zobrazený inštalátor hostiteľa. Rozšírenie nedistribuuje CLI ani nevyžaduje kľúč API. Návrat k vstavanému modulu oprávnenie odstráni. Hostiteľa odinštalujete spustením inštalátora pre Mac s --uninstall alebo pre Windows s -Uninstall.
Overené s Claude Code 2.1.336 a Codex CLI 0.172.0. Iné verzie sa môžu správať odlišne; po zmene verzie znova overte funkčnosť a izoláciu. Protokoly hostiteľa zaznamenávajú len čas, modul, návratový kód a pevný typ chyby, bez výstupu CLI.

Povolenia
- storage: ukladá vaše nastavenia.
- activeTab, scripting: pripojí prepínač ku karte, na ktorej ste klikli na ikonu.
- Voliteľný prístup k webom: iba k webom, ktoré výslovne povolíte, aby sa prepínač mohol nabudúce zobraziť automaticky.
- Voliteľné nativeMessaging: vyžaduje sa iba pri výbere modulu CLI na komunikáciu s nainštalovaným lokálnym hostiteľom.

Vyžaduje Chrome 138 alebo novší. Kvalita prekladu závisí od vybraného modulu.
