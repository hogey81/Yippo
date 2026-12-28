# Testlog Yippo (gesloten test, ronde 2)

Doel: bijhouden wat er tijdens de test is gebeurd, zodat de antwoorden op de aanvraag voor productietoegang kloppen met wat er echt is gedaan. Alleen noteren wat echt is gebeurd.

## Ronde 1 (8 november tot 22 november 2026): 12 testers
Verbeteringen die voortkwamen uit eigen gebruik en video-opnames (niet uit meldingen van testers):
- Tegels vallen rustiger en soepeler.
- De Terug-knop gaat naar het vorige scherm of het menu in plaats van de app te sluiten.
- Delen via de telefoon (native delen).
- Liggende stand verbeterd.
- Dagrecord ververst om middernacht, en de datumbadge toont de dag van vandaag.
- Punten voor speciale dieren die in een ontploffing meegaan; tweede eenhoorn blijft staan.
- Nieuwe spelvormen: Tijdrace, wekelijks toernooi met bracket, prijzenkast.
- Elke vrijdag een nieuwe wereld (wereld 4 tot en met 7).

Feedback van testers: weinig. Wel veel gebruik door een paar testers; de meeste testers speelden kort of af en toe.
Aanvraag productietoegang ingediend op 22 november. Op 23 november beoordeeld: meer tests nodig (opnieuw 14 dagen vanaf 23 november).

## Ronde 2 (23 november tot ongeveer 7 december 2026)
Plan: minstens 12 testers (liefst 15 tot 20), dagelijks gebruik, korte vragenlijst, feedback verwerken.

| Datum | Wat | Aantal testers | Feedback / wat is verbeterd |
|---|---|---|---|
| 24 nov | Nieuwe oproep en vragenlijst klaargezet | | |
| 26 nov | Kwalificatie verlengd t/m donderdag (schema: kwalificatie ma-do, kwartfinale vr, halve finale za, finale zo) | | |
| 27 nov | Eerste bracket-kwartfinale (als er minstens 2 spelers zijn) | | |
| 27 nov | Wereld 8 | | |
| 30 nov | Controle halverwege | | |
| 7 dec | Opnieuw aanvragen | | |

## Ronde 3 (10 december tot ongeveer 24 december 2026)
Tweede afwijzing op 10 december (opnieuw 14 dagen vanaf die datum). Plan: minstens 12 testers (liefst 20), dagelijks gebruik, vragenlijst per e-mail met aanvinkvakjes, echte feedback verwerken.

| Datum | Wat | Aantal testers | Feedback / wat is verbeterd |
|---|---|---|---|
| 7 dec | Nieuwe hindernis (boomstam) voor wereld 10 klaargezet | | |
| 12 dec | Pushmeldingen ingericht (Firebase, Supabase, geplande taken), privacytekst en Veiligheid van gegevens bijgewerkt | | |
| 12 dec | Versie 1.0.7 (code 70) met meldingen en beoordelingsvraag ingediend in de gesloten test | | |
| 17-18 dec | Controle halverwege; pushmeldingen gerepareerd | Dagrecord-melding kwam niet aan: cron stuurde geen sleutel (401) en het FCM-geheim was onvolledig. Opgelost: JWT-controle uit voor push-record, geheim opnieuw gevuld; de melding komt nu aan (tekst: "Kan JIJ het record verslaan?"). push-toernooi: cron krijgt de anon-sleutel, 200 OK. Testers en actieve spelers nog op te halen. | Toernooimelding nog te testen met een echte kwartfinale |
| 18 dec | Wereld 10 (De Bosdieren) | | |
| 21 dec | Meer eenhoorns, meer punten voor twee speciale dieren, dagelijks rad en streak-beloning | | |
| 25 dec | Wereld 11 (De Boerderij) | | |
| 1 jan | Wereld 12 (De Vogels) | | |
| 24 dec | Opnieuw aanvragen, alleen met eerlijke antwoorden uit dit logboek | | |

## Productie-aanvraag 3 (28 dec 2026, 17:51)
Ingediend. Antwoorden: 12 testers 14 dagen, vragenlijst 2 ingevuld (eigen gebruik), 2-4 spelers per dag met score, wijzigingen: vragenlijst, speeltijd, top-100, Hoofdmenu, wekelijkse wereld, account pas vanaf level 6. Status: wacht op Google (meestal binnen 7 dagen).
