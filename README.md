# Julkalender

Tjugofyra luckor, en per dag i december, med en kort hälsning från tomten och ett litet uppdrag. Luckorna öppnas vid midnatt svensk tid, kan läsas upp högt och fungerar utan inloggning.

![Julkalender](public/kort.png)

**Spela:** https://julkalender.skolappar.org · **På Skolappar:** [skolappar.org/app/julkalender](https://www.skolappar.org/app/julkalender) · öppen källkod (MIT)

## Om appen

En julkalender för barn med 24 luckor: en öppnas varje dag i december fram till julafton.

Bakom varje lucka finns en kort hälsning från tomten och ett litet uppdrag som passar i klassrummet eller hemma – säg något snällt till någon du inte brukar prata med, rita en fågel som huttrar, räkna något i rummet.

- Luckorna öppnas vid midnatt svensk tid, oavsett vilken tidszon enheten står på.
- Tryck "Läs upp" så läser webbläsaren texten högt på svenska. Ingen inloggning, ingen mikrofon, inga uppgifter lämnar enheten.
- Öppnade luckor kommer ihåg på enheten. Ingenting sparas på en server och ingen statistik förs.
- Lärare kan trycka "Visa alla luckor" för att bläddra igenom hela kalendern i förväg.

Passar från förskoleklass till åk 3, och fungerar lika bra på iPad som på mobil och dator.

## Läroplanen

Julkalender följer Lgr22 och tränar det här centrala innehållet:

- **Svenska, åk 1–3 – Tala, lyssna och samtala:** Strukturerade samtal. Att berätta om vardagliga händelser samt att uttrycka känslor, kunskaper och åsikter. Att lyssna, ställa frågor och ge kommentarer. (SV.1-3.2.1)
- **Svenska, åk 1–3 – Tala, lyssna och samtala:** Att lyssna aktivt och återberätta viktiga delar av ett innehåll. (SV.1-3.2.2)

## Om Skolappar

Julkalender är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Julkalender körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Så går ett samtal till

1. Barnet trycker på dagens lucka. Tomten hälsar: "I dag är det den tredje
   december, och det är tjugoett dagar kvar till jul."
2. Han berättar dagens historia (samma text som står i rutan) och ställer en fråga.
3. Fyra frågor dyker upp som knappar, plus en mikrofonknapp **"Säg din fråga"**
   och ett fält för den som hellre skriver. Tomten svarar med samma röst.
4. Efter två frågor tackar han för sig: "Det var trevligt att tala med dig i
   dag. Vi ses igen i morgon. Nu måste jag ..." – och sysslan är olika varje dag
   (mata renarna, baka pepparkakor, lasta släden ...).

Fritextfrågor matchas först mot dagens svar och mot elva vanliga frågor (renarna,
nissarna, skorstenen, sommaren ...); då svarar tomten med sin inspelade röst. Har han
inget färdigt svar går frågan till appens egen AI hos Shipholm
(`POST api.shipholm.com/ai/julkalender`) och svaret läses upp med rösten `omni`
(`POST api.shipholm.com/speak`). Instruktionen till modellen – vem tomten är, korta
svar, frågar aldrig efter namn eller var barnet bor – sätts av ägaren med
`enable_web_ai`, inte av sidan. Sidan skickar dagens hälsning och berättelse och de
senaste replikerna som sammanhang. Går något fel säger tomten sitt inspelade "vet inte".

### Röstfrågor

Mikrofonen använder **Shipholms tal** (`talk.js`, `POST api.shipholm.com/talk`): tryck,
prata, tryck igen. Inspelningen tolkas av Shipholms taligenkänning i Sverige och
raderas; det som hördes går till AI:n och tillbaka till sidan. Inget sparas, ingen
nyckel finns i sidan. Har tomten ett inspelat svar på det som hördes används det,
annars AI:ns svar. Texten under mikrofonen säger vart det man säger går.

Kan webbläsaren inte spela in (eller finns inte `talk.js`) används webbläsarens egen
röstigenkänning (`SpeechRecognition`, `lang="sv-SE"`), som förut, och saknas den också
fungerar skrivfältet som vanligt.

Tomten tystas innan mikrofonen slås på, annars hör den hans egen röst. Inspelningen
stängs av efter 12 sekunder, när luckan stängs, och när frågan skickats.

## Filer

| Fil | Vad den gör |
|---|---|
| `index.html` | Sidan, metadata och startskärmen |
| `styles.css` | Kalenderns utseende |
| `app.js` | Luckorna, datumen, texterna (24 st) och samtalslogiken |
| `public/tomte.js` | Tomtens repliker: hälsning, fråga, svar och avsked |
| `public/roster/` | 204 mp3-filer med tomtens röst |
| `public/` | Ikoner, Fredoka-typsnitt, manifest, robots |
| `tools/tomte_data.py` | Innehållet i samtalen, en post per lucka |
| `tools/tomte_samtal.py` | Skriver `public/tomte.js` och spelar in rösterna |
| `tools/tomte_rost.py` | Spelar in dagens historia (`dag-NN.mp3`) |
| `bygg_ikoner.py` | Ritar om ikonerna utan externa bilder |

## Köra lokalt

```bash
mkdir -p .lokal && cp index.html styles.css app.js .lokal/ && cp -r public/* .lokal/
cd .lokal && python3 -m http.server 8190
```

Öppna <http://127.0.0.1:8190/>. Vill du se en lucka innan december: sätt
`localStorage.setItem("julkalender-oppnade-v1", "[1,2,3]")` i konsolen, eller
tryck "Visa alla luckor" i sidfoten.

## Spela in rösterna igen

```bash
python3 tools/tomte_samtal.py            # texter + alla röster
python3 tools/tomte_samtal.py --texter   # bara public/tomte.js
python3 tools/tomte_samtal.py --only 3   # bara lucka 3
```

Adress och nyckel till rösttjänsten läses från `/opt/data/.audio`
(`OMNI_URL`, `OMNI_KEY`). Ändrar du en replik i `tools/tomte_data.py` måste du
köra om skriptet **och** deploya, annars säger rösten något annat än texten.

## Drift

Statisk sajt i nginx (`Dockerfile`), publicerad som git-app på AgentHotel:
`julkalender.skolappar.org`.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
