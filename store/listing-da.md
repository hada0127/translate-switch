# Translate Switch - Oversættelsesknap — Chrome Web Store-beskrivelse (dansk)

## Summary (≤132 chars)
Oversætter kun det valgte sprog med Chromes indbyggede oversætter på enheden. ⌘K / Ctrl+K slår til/fra; peg for at se originalen.

## Description
Translate Switch erstatter kun de fremmedsprogede sætninger på en side med dit sprog og lader alt andet være. Siden bliver ikke genindlæst eller gengivet på ny; du kan bruge Chromes indbyggede oversætter på enheden eller en valgfri Claude- eller Codex-CLI-motor.

Tryk på ⌘K (Mac) / Ctrl+K (Windows) for at slå oversættelse til eller fra på den side, du læser. Når knappen først er på siden, behøver du ikke klikke på ikonet i værktøjslinjen.

Funktioner
- Genvejen ⌘K (Mac) / Ctrl+K (Windows) slår oversættelse til og fra med det samme; virker med alle tastaturlayout.
- (indbygget motor) Oversættelse på enheden (Chromes indbyggede Translator API). Intet sideindhold sendes til nogen server.
- Med Claude- eller Codex-CLI-motoren sendes teksten på de sider, du oversætter, til Anthropic eller OpenAI via CLI’en installeret på denne computer under udbyderens vilkår. Opbevaring og brug følger udbyderens vilkår og privatlivspolitik.
- Oversat tekst fremhæves med en lys baggrund og en prikket understregning; hold musen over for at se originalen og det registrerede sprog.
- Kildesprog: automatisk registrering eller et fast sprog. Målsprog: et af de 39 sprog, Chrome understøtter (som standard dit browsersprog).
- Slå den til for hvert websted, eller tillad alle websteder én gang. Automatisk oversættelse, når en side åbnes, gælder kun de websteder, du har valgt det for; på et nyt websted vises knappen, og du slår til med ⌘K / Ctrl+K eller knappen.
- Knappen kan flyttes og skjules; fremhævningsfarven kan ændres.
- Brugerfladen findes på 40 sprog.

Første gang (indbygget motor)
1. Klik på ikonet, og download oversættelsesmodellen én gang (“Download model”; én gang pr. sprogpar, deles i hele Chrome).
2. Klik på “Slå til” (eller tryk på ⌘K / Ctrl+K) for at oversætte den aktuelle side. Tillad adgang til webstedet, hvis knappen automatisk skal vises ved næste besøg.
3. På hvert nyt websted kræver Chrome ét klik på siden før den første oversættelse; tryk på knappen, når den viser “Klik for at oversætte”.

Valgfri CLI-opsætning (Mac og Windows)
Installer din egen Claude Code eller Codex CLI, log ind, og vælg den i indstillingerne. Tillad den valgfrie nativeMessaging-tilladelse, og download og kør det viste installationsprogram til værten. Udvidelsen distribuerer ikke en CLI og kræver ikke en API-nøgle. Tilladelsen fjernes, når du vender tilbage til den indbyggede motor. Afinstaller værten ved at køre Mac-installationsprogrammet med --uninstall eller Windows-installationsprogrammet med -Uninstall.
Kontrolleret med Claude Code 2.1.336 og Codex CLI 0.172.0. Andre versioner kan opføre sig anderledes; kontroller funktion og isolation igen efter versionsskift. Værtslogge indeholder kun tid, motor, afslutningskode og en fast fejltype, uden CLI-output.

Tilladelser
- storage: gemmer dine indstillinger.
- activeTab, scripting: sætter knappen på den fane, hvor du klikkede på ikonet.
- Valgfri adgang til websteder: kun for websteder, du udtrykkeligt tillader, så knappen kan vises automatisk næste gang.
- Valgfri nativeMessaging: anmodes kun ved valg af en CLI-motor for at kommunikere med den installerede lokale vært.

Kræver Chrome 138 eller nyere. Oversættelseskvaliteten afhænger af den valgte motor.
