# Translate Switch - Prekidač za prijevod — opis u Chrome web-trgovini (hrvatski)

## Summary (≤132 chars)
Prevodi samo odabrani jezik Chromeovim prevoditeljem na uređaju. ⌘K / Ctrl+K uključuje i isključuje; zadržite pokazivač za izvornik.

## Description
Translate Switch na stranici zamjenjuje vašim jezikom samo rečenice na stranom jeziku, a sve ostalo ostavlja netaknutim. Stranica se ne učitava ponovno niti se iznova iscrtava; možete koristiti Chromeov ugrađeni prevoditelj na uređaju ili neobavezni mehanizam Claude ili Codex CLI.

Pritisnite ⌘K (Mac) / Ctrl+K (Windows) da biste uključili ili isključili prijevod stranice koju čitate. Kad je prekidač već na stranici, ne morate kliknuti ikonu na alatnoj traci.

Značajke
- Prečac ⌘K (Mac) / Ctrl+K (Windows) odmah uključuje i isključuje prijevod; radi sa svakim rasporedom tipkovnice.
- (ugrađeni mehanizam) Prijevod na uređaju (Chromeov ugrađeni Translator API). Nikakav sadržaj stranice ne šalje se ni na jedan poslužitelj.
- Uz mehanizam Claude ili Codex CLI tekst stranica za prijevod šalje se tvrtki Anthropic ili OpenAI putem CLI-ja instaliranog na ovom računalu, prema uvjetima tog pružatelja. Pohrana i uporaba slijede njegove uvjete i pravila privatnosti.
- Prevedeni tekst istaknut je svijetlom pozadinom i točkastim podcrtavanjem; zadržite pokazivač iznad njega da biste vidjeli izvornik i prepoznati jezik.
- Izvorni jezik: automatsko prepoznavanje ili odabrani jezik. Ciljni jezik: bilo koji od 39 jezika koje Chrome podržava (zadano je jezik preglednika).
- Uključite ga za pojedine web-lokacije ili jednom dopustite sve web-lokacije. Automatski prijevod pri otvaranju stranice vrijedi samo za web-lokacije za koje ste ga postavili; na novoj web-lokaciji prikazuje se prekidač, a prijevod uključujete prečacem ⌘K / Ctrl+K ili prekidačem.
- Prekidač se može premjestiti i sakriti; boja isticanja može se prilagoditi.
- Sučelje na 40 jezika.

Prvo korištenje (ugrađeni mehanizam)
1. Kliknite ikonu i jednom preuzmite model za prijevod („Preuzmi model”; jednom po jezičnom paru, dijeli se u cijelom Chromeu).
2. Kliknite „Uključi” (ili pritisnite ⌘K / Ctrl+K) da biste preveli trenutačnu stranicu. Dopustite pristup web-lokaciji ako želite da se prekidač automatski pojavi pri sljedećem posjetu.
3. Na svakoj novoj web-lokaciji Chrome prije prvog prijevoda traži jedan klik unutar stranice; pritisnite prekidač kad prikaže „Kliknite za prijevod”.

Neobavezno postavljanje CLI-ja (Mac i Windows)
Instalirajte vlastiti Claude Code ili Codex CLI, prijavite se i odaberite ga u opcijama. Dopustite neobavezno dopuštenje nativeMessaging te preuzmite i pokrenite prikazani instalacijski program domaćina. Proširenje ne distribuira CLI niti zahtijeva API ključ. Povratak na ugrađeni mehanizam uklanja dopuštenje. Domaćina deinstalirajte pokretanjem instalacijskog programa za Mac s --uninstall ili za Windows s -Uninstall.
Provjereno s Claude Code 2.1.336 i Codex CLI 0.172.0. Druge verzije mogu se ponašati drukčije; nakon promjene verzije ponovno provjerite rad i izolaciju. Zapisnici domaćina bilježe samo vrijeme, mehanizam, izlazni kod i fiksnu vrstu pogreške, bez izlaza CLI-ja.

Dopuštenja
- storage: sprema vaše postavke.
- activeTab, scripting: dodaje prekidač na karticu na kojoj ste kliknuli ikonu.
- Neobavezan pristup web-lokacijama: samo onima koje izričito dopustite, kako bi se prekidač sljedeći put mogao automatski pojaviti.
- Neobavezni nativeMessaging: traži se samo pri odabiru CLI mehanizma za komunikaciju s instaliranim lokalnim domaćinom.

Zahtijeva Chrome 138 ili noviji. Kvaliteta prijevoda ovisi o odabranom mehanizmu.
