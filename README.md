# Julkalender

En julkalender för barn: 24 luckor, en per dag i december. När en lucka öppnas
berättar tomten vilken dag det är och hur många dagar det är kvar till jul, läser
en kort historia om dagen och ställer en fråga. Barnet får sedan fråga honom två
saker innan han måste gå och göra dagens syssla.

- Ingen inloggning, inga konton, ingen reklam.
- Inga nätanrop till tredje part: typsnitt, ikoner och ljud ligger i repot. Frågor som
  tomten inte har ett svar på går till Shipholm (appens värd), se nedan.
- Inget sparas på en server. Öppnade luckor ligger i `localStorage`.
- Tomtens röst är förinspelad (ElevenLabs, rösten Malin) och ligger som mp3 i
  `public/roster/`. Saknas en fil visas texten och appen är tyst – ingen
  talsyntes används.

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

## Play it

**https://julkalender.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/50732950-0c11-434f-9308-4f9b81b399a0

> Tjugofyra luckor, en per dag i december, med en kort hälsning från tomten och ett litet uppdrag. Luckorna öppnas vid midnatt svensk tid, kan läsas upp högt och fungerar utan inloggning.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
