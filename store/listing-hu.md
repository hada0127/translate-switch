# Translate Switch - Fordításkapcsoló — Chrome Internetes áruház leírás (magyar)

## Summary (≤132 chars)
Csak a kiválasztott nyelvet fordítja a Chrome eszközön futó fordítójával. ⌘K / Ctrl+K be/ki; az eredetiért vigye fölé az egeret.

## Description
A Translate Switch az oldalon csak az idegen nyelvű mondatokat cseréli le az Ön nyelvére, minden mást érintetlenül hagy. Nem tölti újra és nem rajzolja újra az oldalt; használhatja a Chrome beépített, az eszközön futó fordítóját vagy a választható Claude vagy Codex CLI-motort.

Nyomja meg a ⌘K (Mac) / Ctrl+K (Windows) billentyűket az éppen olvasott oldal fordításának be- vagy kikapcsolásához. Ha a kapcsoló már ott van az oldalon, nem kell az eszköztár ikonjára kattintania.

Funkciók
- A ⌘K (Mac) / Ctrl+K (Windows) billentyűparancs azonnal be- és kikapcsolja a fordítást; bármilyen billentyűzetkiosztással működik.
- (beépített motor) Fordítás az eszközön (a Chrome beépített Translator API-ja). Az oldal tartalmát semmilyen szerverre nem küldi el.
- A Claude vagy Codex CLI-motor használatakor a fordítandó oldalak szövegét az ezen a számítógépen telepített CLI elküldi az Anthropic vagy az OpenAI részére, a szolgáltató feltételei szerint. A megőrzésre és felhasználásra a szolgáltató feltételei és adatvédelmi szabályzata vonatkozik.
- A lefordított szöveget világos háttér és pontozott aláhúzás jelöli; ha fölé viszi az egeret, láthatja az eredetit és a felismert nyelvet.
- Forrásnyelv: automatikus felismerés vagy rögzített nyelv. Célnyelv: a Chrome által támogatott 39 nyelv bármelyike (alapértelmezés szerint a böngésző nyelve).
- Webhelyenként kapcsolható be, vagy egyszerre engedélyezhető minden webhelyen. Az oldal megnyitásakor történő automatikus fordítás csak azokon a webhelyeken működik, ahol beállította; új webhelyen megjelenik a kapcsoló, és a ⌘K / Ctrl+K billentyűkkel vagy a kapcsolóval kapcsolhatja be.
- Áthelyezhető, elrejthető kapcsológomb; állítható kiemelési szín.
- 40 nyelvű felület.

Első használat (beépített motor)
1. Kattintson az ikonra, és egyszer töltse le a fordítási modellt („Modell letöltése”; nyelvpáronként egyszer, az egész Chrome közösen használja).
2. Kattintson a „Bekapcsolás” gombra (vagy nyomja meg a ⌘K / Ctrl+K billentyűket) az aktuális oldal lefordításához. Engedélyezze a webhely-hozzáférést, ha azt szeretné, hogy a kapcsoló a következő látogatáskor automatikusan megjelenjen.
3. Minden új webhelyen a Chrome az első fordítás előtt egy kattintást kér az oldalon belül; nyomja meg a kapcsolót, amikor a „Kattintson a fordításhoz” felirat látható rajta.

Választható CLI-beállítás (Mac és Windows)
Telepítse saját Claude Code vagy Codex CLI-jét, jelentkezzen be, és válassza ki a Beállításokban. Engedélyezze a választható nativeMessaging jogosultságot, majd töltse le és futtassa a megjelenített gazdaprogram-telepítőt. A bővítmény nem terjeszt CLI-t, és nem igényel API-kulcsot. A beépített motorra visszatérés eltávolítja a jogosultságot. A gazdaprogram eltávolításához futtassa a Mac-telepítőt --uninstall vagy a Windows-telepítőt -Uninstall kapcsolóval.
Ellenőrizve: Claude Code 2.1.336 és Codex CLI 0.172.0. Más verziók eltérően működhetnek; verzióváltás után ellenőrizze újra a működést és az elkülönítést. A gazdaprogram naplói csak az időt, a motort, a kilépési kódot és egy rögzített hibatípust tartalmaznak, CLI-kimenetet nem.

Engedélyek
- storage: menti a beállításokat.
- activeTab, scripting: a kapcsolót ahhoz a laphoz adja, ahol az ikonra kattintott.
- Opcionális webhely-hozzáférés: csak a kifejezetten engedélyezett webhelyekhez, hogy a kapcsoló legközelebb automatikusan megjelenhessen.
- Választható nativeMessaging: csak CLI-motor kiválasztásakor kéri, a telepített helyi gazdaprogrammal való kommunikációhoz.

Chrome 138 vagy újabb verzió szükséges. A fordítás minősége a kiválasztott motortól függ.
