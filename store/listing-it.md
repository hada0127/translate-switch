# Translate Switch - Interruttore di traduzione — scheda Chrome Web Store (italiano)

## Summary (≤132 chars)
Traduce solo la lingua scelta con il traduttore di Chrome sul dispositivo. ⌘K / Ctrl+K per attivare; passa il mouse per l'originale.

## Description
Translate Switch sostituisce con la tua lingua solo le frasi in lingua straniera di una pagina e lascia tutto il resto invariato. Non ricarica né ricostruisce la pagina: puoi usare il traduttore integrato di Chrome sul dispositivo oppure un motore CLI Claude o Codex opzionale.

Premi ⌘K (Mac) / Ctrl+K (Windows) per attivare o disattivare la traduzione della pagina che stai leggendo. Quando l'interruttore è già sulla pagina, non serve fare clic sull'icona nella barra degli strumenti.

Funzionalità
- La scorciatoia ⌘K (Mac) / Ctrl+K (Windows) attiva e disattiva subito la traduzione; funziona con qualsiasi layout di tastiera.
- (motore integrato) Traduzione sul dispositivo (API Translator integrata in Chrome). Nessun contenuto della pagina viene inviato a un server.
- Con il motore CLI Claude o Codex, il testo delle pagine da tradurre viene inviato ad Anthropic o OpenAI tramite la CLI installata su questo computer, secondo i termini del fornitore. Conservazione e utilizzo seguono i suoi termini e la sua informativa sulla privacy.
- Il testo tradotto è evidenziato con uno sfondo chiaro e una sottolineatura punteggiata; passaci sopra con il mouse per vedere l'originale e la lingua rilevata.
- Lingua di origine: rilevamento automatico o lingua fissa. Lingua di destinazione: una qualsiasi delle 39 lingue supportate da Chrome (per impostazione predefinita, la lingua del browser).
- Attivalo sito per sito oppure consenti tutti i siti una volta sola. La traduzione automatica all'apertura di una pagina vale solo per i siti in cui l'hai impostata; su un nuovo sito compare l'interruttore e lo attivi con ⌘K / Ctrl+K o con l'interruttore stesso.
- Pulsante interruttore spostabile e nascondibile; colore di evidenziazione personalizzabile.
- Interfaccia disponibile in 40 lingue.

Primo utilizzo (motore integrato)
1. Fai clic sull'icona e scarica una volta il modello di traduzione («Scarica modello»; una volta per coppia di lingue, condiviso in tutto Chrome).
2. Fai clic su «Attiva» (o premi ⌘K / Ctrl+K) per tradurre la pagina corrente. Consenti l'accesso al sito se vuoi che l'interruttore compaia automaticamente alla prossima visita.
3. Su ogni nuovo sito Chrome richiede un clic nella pagina prima della prima traduzione; premi l'interruttore quando mostra «Fai clic per tradurre».

Configurazione CLI opzionale (Mac e Windows)
Installa la tua CLI Claude Code o Codex, accedi e selezionala nelle Opzioni. Consenti il permesso opzionale nativeMessaging e scarica ed esegui il programma di installazione dell’host indicato. L’estensione non distribuisce CLI e non richiede chiavi API. Tornando al motore integrato, il permesso viene rimosso. Per disinstallare l’host, esegui il programma di installazione Mac con --uninstall o quello Windows con -Uninstall.
Verificato con Claude Code 2.1.336 e Codex CLI 0.172.0. Altre versioni possono comportarsi diversamente; dopo un cambio di versione verifica nuovamente funzionamento e isolamento. I log dell’host registrano solo ora, motore, codice di uscita e un tipo di errore fisso, senza l’output della CLI.

Autorizzazioni
- storage: salva le tue impostazioni.
- activeTab, scripting: aggiunge l'interruttore alla scheda in cui hai fatto clic sull'icona.
- Accesso facoltativo ai siti: solo per i siti che consenti esplicitamente, così l'interruttore compare automaticamente la volta successiva.
- nativeMessaging opzionale: richiesto solo quando si seleziona un motore CLI, per comunicare con l’host locale installato.

Richiede Chrome 138 o versioni successive. La qualità della traduzione dipende dal motore selezionato.
