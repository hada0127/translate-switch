# Translate Switch - Stikalo za prevajanje — opis v Spletni trgovini Chrome (slovenščina)

## Summary (≤132 chars)
Prevaja le izbrani jezik z vgrajenim prevajalnikom Chrome v napravi. ⌘K / Ctrl+K vklopi in izklopi; pokažite z miško za izvirnik.

## Description
Translate Switch na strani zamenja le stavke v tujem jeziku z vašim jezikom, vse drugo pa pusti nespremenjeno. Strani ne naloži ali izriše znova; uporabite lahko vgrajeni prevajalnik Chrome v napravi ali izbirni pogon Claude ali Codex CLI.

Pritisnite ⌘K (Mac) / Ctrl+K (Windows), da vklopite ali izklopite prevod strani, ki jo berete. Ko je stikalo že na strani, vam ni treba klikniti ikone v orodni vrstici.

Funkcije
- Bližnjica ⌘K (Mac) / Ctrl+K (Windows) takoj vklopi ali izklopi prevajanje; deluje s katero koli razporeditvijo tipkovnice.
- (vgrajeni pogon) Prevajanje v napravi (vgrajeni Translator API v Chromu). Nobena vsebina strani se ne pošilja na strežnik.
- Pri pogonu Claude ali Codex CLI se besedilo strani za prevajanje prek CLI, nameščenega v tem računalniku, pošlje ponudniku Anthropic ali OpenAI pod njegovimi pogoji. Hramba in uporaba sledita ponudnikovim pogojem in pravilniku o zasebnosti.
- Prevedeno besedilo je označeno s svetlim ozadjem in pikčastim podčrtajem; z miško pokažite nanj, da vidite izvirnik in zaznani jezik.
- Izvorni jezik: samodejno zaznavanje ali določen jezik. Ciljni jezik: kateri koli od 39 jezikov, ki jih podpira Chrome (privzeto jezik brskalnika).
- Vklopite ga za posamezna spletna mesta ali enkrat dovolite vsa mesta. Samodejno prevajanje ob odprtju strani velja le za mesta, kjer ste ga nastavili; na novem mestu se prikaže le stikalo, prevajanje pa vklopite z ⌘K / Ctrl+K ali s stikalom.
- Gumb stikala lahko premaknete in skrijete; barvo označevanja lahko nastavite.
- Uporabniški vmesnik v 40 jezikih.

Prva uporaba (vgrajeni pogon)
1. Kliknite ikono in enkrat prenesite model za prevajanje z gumbom »Prenesi model« (za vsak jezikovni par; v skupni rabi v celotnem Chromu).
2. Kliknite »Vklopi« (ali pritisnite ⌘K / Ctrl+K), da prevedete trenutno stran. Dovolite dostop do mesta, če želite, da se stikalo ob naslednjem obisku prikaže samodejno.
3. Na vsakem novem mestu Chrome pred prvim prevodom zahteva en klik na strani; pritisnite stikalo, ko prikaže »Kliknite za prevod«.

Izbirna nastavitev CLI (Mac in Windows)
Namestite svoj Claude Code ali Codex CLI, se prijavite in ga izberite v možnostih. Dovolite izbirno dovoljenje nativeMessaging ter prenesite in zaženite prikazani namestitveni program gostitelja. Razširitev ne distribuira CLI in ne zahteva ključa API. Vrnitev na vgrajeni pogon odstrani dovoljenje. Gostitelja odstranite tako, da zaženete namestitveni program za Mac z --uninstall ali za Windows z -Uninstall.
Preverjeno s Claude Code 2.1.336 in Codex CLI 0.172.0. Druge različice se lahko vedejo drugače; po spremembi različice znova preverite delovanje in izolacijo. Dnevniki gostitelja beležijo le čas, pogon, izhodno kodo in fiksno vrsto napake, brez izhoda CLI.

Dovoljenja
- storage: shranjuje vaše nastavitve.
- activeTab, scripting: pripne stikalo na zavihek, v katerem ste kliknili ikono.
- Izbirni dostop do spletnih mest: le do mest, ki jih izrecno dovolite, da se lahko stikalo naslednjič prikaže samodejno.
- Izbirno nativeMessaging: zahtevano le ob izbiri pogona CLI za komunikacijo z nameščenim lokalnim gostiteljem.

Zahteva Chrome 138 ali novejši. Kakovost prevoda je odvisna od izbranega pogona.
