# Translate Switch - Vertaalschakelaar — Chrome Web Store-vermelding (Nederlands)

## Summary (≤132 chars)
Vertaalt alleen de gekozen taal met de vertaler van Chrome, op je apparaat. ⌘K / Ctrl+K zet het aan/uit; hover voor het origineel.

## Description
Translate Switch vervangt alleen de zinnen in een vreemde taal op een pagina door jouw taal en laat de rest ongemoeid. De pagina wordt niet opnieuw geladen of opgebouwd; je kunt de ingebouwde vertaler van Chrome op je apparaat gebruiken of een optionele Claude- of Codex-CLI-engine.

Druk op ⌘K (Mac) / Ctrl+K (Windows) om de vertaling van de pagina die je leest aan of uit te zetten. Staat de schakelaar eenmaal op een pagina, dan hoef je niet meer op het pictogram in de werkbalk te klikken.

Functies
- Sneltoets ⌘K (Mac) / Ctrl+K (Windows) zet de vertaling direct aan of uit; werkt met elke toetsenbordindeling.
- (ingebouwde engine) Vertaling op het apparaat (de ingebouwde Translator API van Chrome). Er wordt geen pagina-inhoud naar een server gestuurd.
- Met de Claude- of Codex-CLI-engine wordt de tekst van de te vertalen pagina’s via de op deze computer geïnstalleerde CLI naar Anthropic of OpenAI gestuurd, onder de voorwaarden van die aanbieder. Bewaring en gebruik volgen diens voorwaarden en privacybeleid.
- Vertaalde tekst krijgt een lichte achtergrond en een gestippelde onderstreping; beweeg de muis erover om het origineel en de herkende taal te zien.
- Brontaal: automatisch herkennen of een vaste taal. Doeltaal: elk van de 39 talen die Chrome ondersteunt (standaard de taal van je browser).
- Zet het per site aan, of geef eenmalig toestemming voor alle sites. Automatisch vertalen bij het openen van een pagina gebeurt alleen op sites waarvoor je dat instelt; op een nieuwe site verschijnt alleen de schakelaar en zet je de vertaling aan met ⌘K / Ctrl+K of de schakelaar.
- Verplaatsbare, verbergbare schakelknop; instelbare markeerkleur.
- Interface beschikbaar in 40 talen.

Eerste gebruik (ingebouwde engine)
1. Klik op het pictogram en download het vertaalmodel eenmalig met ‘Model downloaden’ (per taalpaar; gedeeld binnen heel Chrome).
2. Klik op ‘Inschakelen’ (of druk op ⌘K / Ctrl+K) om de huidige pagina te vertalen. Sta sitetoegang toe als je wilt dat de schakelaar bij je volgende bezoek automatisch verschijnt.
3. Op elke nieuwe site vraagt Chrome vóór de eerste vertaling om één klik op de pagina; druk op de schakelaar wanneer die ‘Klik om te vertalen’ toont.

Optionele CLI-installatie (Mac en Windows)
Installeer je eigen Claude Code of Codex CLI, meld je aan en selecteer deze in Opties. Sta de optionele nativeMessaging-machtiging toe en download en start het daar getoonde hostinstallatieprogramma. De extensie levert geen CLI en vereist geen API-sleutel. Teruggaan naar de ingebouwde engine verwijdert de machtiging. Verwijder de host door het Mac-installatieprogramma met --uninstall of het Windows-installatieprogramma met -Uninstall uit te voeren.
Gecontroleerd met Claude Code 2.1.336 en Codex CLI 0.172.0. Andere versies kunnen anders werken; controleer werking en isolatie opnieuw na een versiewijziging. Hostlogboeken bevatten alleen tijd, engine, afsluitcode en een vast fouttype, zonder CLI-uitvoer.

Rechten
- storage: slaat je instellingen op.
- activeTab, scripting: plaatst de schakelaar op het tabblad waar je op het pictogram hebt geklikt.
- Optionele sitetoegang: alleen voor sites die je uitdrukkelijk toestaat, zodat de schakelaar de volgende keer automatisch verschijnt.
- Optionele nativeMessaging: alleen aangevraagd bij het kiezen van een CLI-engine om met de geïnstalleerde lokale host te communiceren.

Vereist Chrome 138 of hoger. De vertaalkwaliteit hangt af van de gekozen engine.
