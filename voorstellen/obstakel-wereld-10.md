# Voorstel obstakel voor wereld 10 (De Bosdieren): de kooi

Status: **voorstel, nog niet gebouwd.** Ik bouw het pas nadat je het hebt goedgekeurd. Wereld 9 (De Vlinders) is gewoon gebouwd met de bestaande regels.

## Wat is het?
Sommige dieren op het bord zitten **in een kooi**. Een dier in een kooi kun je niet verschuiven. Je opent de kooi door er een rij naast te maken, en daarna moet je het dier nog één keer meenemen in een rij om het te redden. Het past bij het thema van het spel: je bevrijdt dieren.

## Hoe werkt het?
- Een tegel met een kooi heeft een slot (🔒). De tegel **valt gewoon mee** als er onder hem iets wegvalt, maar je kunt hem niet zelf wisselen.
- Zit de tegel in een rij of groep van drie of meer (of wordt hij geraakt door een ontploffing van een speciaal dier), dan **gaat de kooi open**. De tegel zelf blijft staan.
- De volgende keer dat hij in een rij zit, verdwijnt hij gewoon (en telt mee voor je doel).
- De hamer opent een kooi ook (en haalt de tegel pas bij een tweede keer weg).
- Nieuw doel in de levels: **"Bevrijd N dieren"** (🔓 teller bovenin, zoals bij het ijs).

## Hoe leg je het uit aan kinderen?
Een korte uitleg bij het eerste level van wereld 10, met een plaatje:
- Nederlands: "Oh nee! Een dier zit in een kooi. Maak een rij ernaast om de kooi te openen, en daarna nog een keer om het dier te redden."
- English: "Oh no! An animal is locked in a cage. Make a match next to it to open the cage, then match it once more to set the animal free."
- Español: "¡Oh no! Un animal está en una jaula. Haz una fila a su lado para abrir la jaula, y otra vez para liberar al animal."

## Welke code is er nodig?
1. **Tegel-eigenschap `lock`** (0 of 1) die meeverhuist bij vallen, net als bij speciale dieren. Aparte kooi-laag over de tegel tekenen (🔒 en rand).
2. **Wisselen blokkeren:** in `doSwap` en de pointer-handlers een tegel met `lock` niet kunnen selecteren of wisselen. In de hint-zoeker en de "geen zet meer"-controle ook rekening mee houden.
3. **Matchen:** in `clearSet` een tegel met `lock` niet wissen maar `lock` op 0 zetten (met een geluid en een kleine animatie). Ook bij ontploffingen via `expand` en de hamer.
4. **Doel:** nieuw doeltype `free` (aantal bevrijde dieren) in `levelDef`, `goalHave` en de doelrij (`hud`).
5. **Levels:** in `levelDef` bij levels van wereld 10 (361 tot 400) een aantal tegels met een kooi zetten, rustig opbouwend: eerst 2 kooien, later 6 tot 8.
6. **Uitleg en vertalingen:** het uitlegscherm, de doelrij en de hulptekst in het Nederlands, Engels en Spaans.
7. **Tests:** een test dat een gekooide tegel niet te wisselen is, na één match open gaat en na een tweede verdwijnt; en de bot laten spelen op de nieuwe levels.

## Risico's
- **Vastlopen:** als alle bewegende tegels in een kooi zitten of een kooi onder een andere kooi zit, kan er een bord zonder zet ontstaan. Oplossing: bij het maken van het bord kooien op losse plekken zetten en bij geen zet het bord laten schudden (zoals nu al bij een dood bord).
- **Moeilijkheid:** kooien maken levels sneller te moeilijk. Ik begin met weinig kooien en een ruime zettenmarge, en test met de bot.
- **Speciale dieren:** een speciaal dier in een kooi kan niet geactiveerd worden. Ik laat speciale dieren daarom nooit in een kooi starten.
- **Ontploffingen:** één knal kan meerdere kooien tegelijk openen. Dat is leuk, maar maakt levels makkelijker. Dat vang ik op in het levelontwerp.
- **Uitleg:** het is een nieuwe regel. Zonder duidelijke uitleg haken kinderen af. Daarom het eerste kooilevel extra makkelijk.

## Alternatieven
- **Blok dat twee keer geraakt moet worden** (zonder dier erin). Simpeler, minder thematisch.
- **Uitbreidend slijm.** Spannend maar lastig voor kleine kinderen.
- **Muur** (vaste tegel). Eenvoudig te bouwen, maar saai.

## Mijn advies
De kooi. Hij past bij de dieren, hergebruikt het idee van het ijs en leert kinderen een nieuw spelletje in twee stappen.
