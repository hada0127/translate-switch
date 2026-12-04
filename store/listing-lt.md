# Translate Switch - Vertimo jungiklis — „Chrome“ internetinės parduotuvės aprašas (lietuvių k.)

## Summary (≤132 chars)
Verčia tik pasirinktą kalbą „Chrome“ vertėju įrenginyje. ⌘K / Ctrl+K įjungia ir išjungia; užveskite pelę – matysite originalą.

## Description
„Translate Switch“ puslapyje jūsų kalba pakeičia tik užsienio kalba parašytus sakinius, o visa kita lieka nepakitę. Puslapis neperkraunamas ir nepiešiamas iš naujo; galite naudoti integruotą „Chrome“ vertėją įrenginyje arba pasirenkamą Claude ar Codex CLI variklį.

Paspauskite ⌘K (Mac) / Ctrl+K (Windows), kad įjungtumėte arba išjungtumėte skaitomo puslapio vertimą. Kai jungiklis jau yra puslapyje, nebereikia spustelėti piktogramos įrankių juostoje.

Funkcijos
- Spartusis klavišas ⌘K (Mac) / Ctrl+K (Windows) iškart įjungia ir išjungia vertimą; veikia su bet kokiu klaviatūros išdėstymu.
- (integruotas variklis) Vertimas įrenginyje (integruota „Chrome“ Translator API). Joks puslapio turinys nesiunčiamas į jokį serverį.
- Naudojant Claude arba Codex CLI variklį, verčiamų puslapių tekstas per šiame kompiuteryje įdiegtą CLI siunčiamas Anthropic arba OpenAI pagal to teikėjo sąlygas. Saugojimui ir naudojimui taikomos teikėjo sąlygos ir privatumo politika.
- Išverstas tekstas paryškinamas šviesiu fonu ir taškiniu pabraukimu; užvedę pelę pamatysite originalą ir aptiktą kalbą.
- Šaltinio kalba: automatinis aptikimas arba nustatyta kalba. Tikslinė kalba: bet kuri iš 39 „Chrome“ palaikomų kalbų (numatytoji – naršyklės kalba).
- Įjunkite atskiroms svetainėms arba vieną kartą leiskite visas svetaines. Automatinis vertimas atidarius puslapį taikomas tik toms svetainėms, kurioms jį nustatėte; naujoje svetainėje atsiranda jungiklis, o vertimą įjungiate klavišais ⌘K / Ctrl+K arba jungikliu.
- Jungiklio mygtuką galima perkelti ir paslėpti; paryškinimo spalvą galima keisti.
- Sąsaja 40 kalbų.

Pirmasis naudojimas (integruotas variklis)
1. Spustelėkite piktogramą ir vieną kartą atsisiųskite vertimo modelį („Atsisiųsti modelį“; kartą kiekvienai kalbų porai, bendras visai „Chrome“).
2. Spustelėkite „Įjungti“ (arba paspauskite ⌘K / Ctrl+K), kad išverstumėte dabartinį puslapį. Leiskite prieigą prie svetainės, jei norite, kad jungiklis kitą kartą atsirastų automatiškai.
3. Kiekvienoje naujoje svetainėje prieš pirmąjį vertimą „Chrome“ reikalauja vieno spustelėjimo puslapyje; paspauskite jungiklį, kai jame matysite „Spustelėkite, kad išverstumėte“.

Pasirenkamas CLI nustatymas (Mac ir Windows)
Įdiekite savo Claude Code arba Codex CLI, prisijunkite ir pasirinkite jį parinktyse. Suteikite pasirenkamą nativeMessaging leidimą, atsisiųskite ir paleiskite rodomą pagrindinės programos diegimo priemonę. Plėtinys neplatina CLI ir nereikalauja API rakto. Grįžus prie integruoto variklio leidimas pašalinamas. Norėdami pašalinti pagrindinę programą, paleiskite Mac diegimo priemonę su --uninstall arba Windows su -Uninstall.
Patikrinta su Claude Code 2.1.336 ir Codex CLI 0.172.0. Kitos versijos gali veikti kitaip; pakeitę versiją iš naujo patikrinkite veikimą ir izoliaciją. Pagrindinės programos žurnaluose įrašomas tik laikas, variklis, išėjimo kodas ir fiksuotas klaidos tipas, be CLI išvesties.

Leidimai
- storage: išsaugo jūsų nustatymus.
- activeTab, scripting: prideda jungiklį prie skirtuko, kuriame spustelėjote piktogramą.
- Pasirenkama prieiga prie svetainių: tik prie svetainių, kurias aiškiai leidžiate, kad jungiklis kitą kartą galėtų atsirasti automatiškai.
- Pasirenkamas nativeMessaging: prašomas tik renkantis CLI variklį, ryšiui su įdiegta vietine pagrindine programa.

Reikalinga Chrome 138 ar naujesnė versija. Vertimo kokybė priklauso nuo pasirinkto variklio.
