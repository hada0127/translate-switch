# Translate Switch - Käännöskytkin — Chrome Web Store -kuvaus (suomi)

## Summary (≤132 chars)
Kääntää vain valitsemasi kielen Chromen laitteella toimivalla kääntäjällä. ⌘K / Ctrl+K päälle/pois; alkuperäinen näkyy osoittamalla.

## Description
Translate Switch korvaa sivulla vain vieraskieliset lauseet omalla kielelläsi ja jättää kaiken muun ennalleen. Sivua ei ladata eikä piirretä uudelleen: voit käyttää Chromen sisäänrakennettua, laitteella toimivaa kääntäjää tai valinnaista Claude- tai Codex-CLI-moottoria.

Paina ⌘K (Mac) / Ctrl+K (Windows) kytkeäksesi käännöksen päälle tai pois lukemallasi sivulla. Kun kytkin on jo sivulla, työkalupalkin kuvaketta ei tarvitse napsauttaa.

Ominaisuudet
- Pikanäppäin ⌘K (Mac) / Ctrl+K (Windows) kytkee käännöksen päälle ja pois heti; toimii kaikilla näppäimistöasetteluilla.
- (sisäänrakennettu moottori) Käännös laitteella (Chromen sisäänrakennettu Translator API). Sivun sisältöä ei lähetetä millekään palvelimelle.
- Claude- tai Codex-CLI-moottoria käytettäessä käännettävien sivujen teksti lähetetään Anthropicille tai OpenAI:lle tälle tietokoneelle asennetun CLI:n kautta palveluntarjoajan ehtojen mukaisesti. Säilyttämiseen ja käyttöön sovelletaan palveluntarjoajan ehtoja ja tietosuojakäytäntöä.
- Käännetty teksti korostetaan vaalealla taustalla ja pisteviivalla; vie osoitin tekstin päälle nähdäksesi alkuperäisen ja tunnistetun kielen.
- Lähdekieli: automaattinen tunnistus tai kiinteä kieli. Kohdekieli: mikä tahansa Chromen tukemasta 39 kielestä (oletuksena selaimesi kieli).
- Ota käyttöön sivustokohtaisesti tai salli kaikki sivustot kerralla. Automaattinen käännös sivun avautuessa koskee vain sivustoja, joille olet sen asettanut; uudella sivustolla kytkin ilmestyy, ja otat käännöksen käyttöön näppäimillä ⌘K / Ctrl+K tai kytkimestä.
- Siirrettävä ja piilotettava kytkinpainike; korostusvärin voi valita.
- Käyttöliittymä 40 kielellä.

Ensimmäinen käyttökerta (sisäänrakennettu moottori)
1. Napsauta kuvaketta ja lataa käännösmalli kerran (”Lataa malli”; kerran kieliparia kohden, yhteinen koko Chromelle).
2. Napsauta ”Ota käyttöön” (tai paina ⌘K / Ctrl+K) kääntääksesi nykyisen sivun. Salli sivuston käyttöoikeus, jos haluat kytkimen ilmestyvän automaattisesti seuraavalla käynnillä.
3. Jokaisella uudella sivustolla Chrome vaatii yhden napsautuksen sivulla ennen ensimmäistä käännöstä; paina kytkintä, kun siinä lukee ”Käännä napsauttamalla”.

Valinnainen CLI-asennus (Mac ja Windows)
Asenna oma Claude Code tai Codex CLI, kirjaudu sisään ja valitse se asetuksissa. Salli valinnainen nativeMessaging-oikeus ja lataa ja suorita näytetty isäntäohjelman asennusohjelma. Laajennus ei jaa CLI:tä eikä vaadi API-avainta. Sisäänrakennettuun moottoriin palaaminen poistaa oikeuden. Poista isäntäohjelma suorittamalla Mac-asennusohjelma valitsimella --uninstall tai Windows-asennusohjelma valitsimella -Uninstall.
Tarkistettu versioilla Claude Code 2.1.336 ja Codex CLI 0.172.0. Muut versiot voivat toimia eri tavoin; tarkista toiminta ja eristys uudelleen version vaihtamisen jälkeen. Isäntäohjelman lokit sisältävät vain ajan, moottorin, poistumiskoodin ja kiinteän virhetyypin, eivät CLI:n tulostetta.

Käyttöoikeudet
- storage: tallentaa asetuksesi.
- activeTab, scripting: lisää kytkimen välilehteen, jossa napsautit kuvaketta.
- Valinnainen sivustojen käyttöoikeus: vain sivustoille, jotka erikseen sallit, jotta kytkin voi ilmestyä automaattisesti seuraavalla kerralla.
- Valinnainen nativeMessaging: pyydetään vain CLI-moottoria valittaessa yhteydenpitoon asennetun paikallisen isäntäohjelman kanssa.

Vaatii Chrome 138:n tai uudemman. Käännöksen laatu riippuu valitusta moottorista.
