# Translate Switch - Oversettelsesbryter — oppføring i Chrome Nettmarked (norsk)

## Summary (≤132 chars)
Oversetter bare språket du velger, med Chromes innebygde oversetter på enheten. ⌘K / Ctrl+K slår av/på; hold over for originalen.

## Description
Translate Switch erstatter bare setningene på fremmedspråk på en side med ditt språk og lar alt annet være som det er. Siden lastes ikke inn eller tegnes på nytt; du kan bruke Chromes innebygde oversetter på enheten eller en valgfri Claude- eller Codex-CLI-motor.

Trykk ⌘K (Mac) / Ctrl+K (Windows) for å slå oversettelse av eller på for siden du leser. Når bryteren først er på siden, trenger du ikke å klikke på ikonet i verktøylinjen.

Funksjoner
- Hurtigtasten ⌘K (Mac) / Ctrl+K (Windows) slår oversettelse av og på med en gang; fungerer med alle tastaturoppsett.
- (innebygd motor) Oversettelse på enheten (Chromes innebygde Translator API). Ikke noe sideinnhold sendes til noen server.
- Med Claude- eller Codex-CLI-motoren sendes teksten på sidene du oversetter til Anthropic eller OpenAI via CLI-en installert på denne datamaskinen, under leverandørens vilkår. Lagring og bruk følger leverandørens vilkår og personvernregler.
- Oversatt tekst markeres med lys bakgrunn og prikket understreking; hold markøren over for å se originalen og det gjenkjente språket.
- Kildespråk: automatisk gjenkjenning eller et fast språk. Målspråk: hvilket som helst av de 39 språkene Chrome støtter (standard er nettleserspråket).
- Slå det på per nettsted, eller gi tillatelse til alle nettsteder én gang. Automatisk oversettelse når en side åpnes, gjelder bare nettsteder du har valgt det for; på et nytt nettsted festes bare bryteren, og du slår oversettelsen på med ⌘K / Ctrl+K eller bryteren.
- Flyttbar bryterknapp som kan skjules; valgfri markeringsfarge.
- Grensesnitt på 40 språk.

Første gangs bruk (innebygd motor)
1. Klikk på ikonet og last ned oversettelsesmodellen én gang med «Last ned modell» (per språkpar; delt i hele Chrome).
2. Klikk på «Slå på» (eller trykk ⌘K / Ctrl+K) for å oversette gjeldende side. Gi tilgang til nettstedet hvis du vil at bryteren skal festes automatisk neste gang du besøker det.
3. På hvert nytt nettsted krever Chrome ett klikk på siden før den første oversettelsen; trykk på bryteren når den viser «Klikk for å oversette».

Valgfritt CLI-oppsett (Mac og Windows)
Installer din egen Claude Code eller Codex CLI, logg inn og velg den i innstillingene. Tillat den valgfrie nativeMessaging-tillatelsen, og last ned og kjør installasjonsprogrammet for verten som vises der. Utvidelsen distribuerer ingen CLI og krever ingen API-nøkkel. Tillatelsen fjernes når du går tilbake til den innebygde motoren. Avinstaller verten ved å kjøre Mac-installasjonsprogrammet med --uninstall eller Windows-installasjonsprogrammet med -Uninstall.
Kontrollert med Claude Code 2.1.336 og Codex CLI 0.172.0. Andre versjoner kan oppføre seg annerledes; kontroller funksjon og isolasjon på nytt etter versjonsbytte. Vertslogger inneholder bare tid, motor, avslutningskode og en fast feiltype, uten CLI-utdata.

Tillatelser
- storage: lagrer innstillingene dine.
- activeTab, scripting: fester bryteren til fanen der du klikket på ikonet.
- Valgfri tilgang til nettsteder: bare for nettsteder du uttrykkelig tillater, slik at bryteren kan festes automatisk neste gang.
- Valgfri nativeMessaging: forespørres bare når du velger en CLI-motor, for å kommunisere med den installerte lokale verten.

Krever Chrome 138 eller nyere. Oversettelseskvaliteten avhenger av den valgte motoren.
