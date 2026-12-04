/* Julkalender – logiken.
   Regler som gäller: inga nätanrop utom tomtens egna röstfiler och
   skolappars anonyma räknare (kotten.js, bara antal), ingen
   inloggning, inget sparas på server. Vilka luckor som öppnats ligger i
   localStorage på enheten. Datum räknas i svensk tid, så en lucka öppnas vid
   midnatt i Stockholm även om plattan går på annan tidszon.

   Rösten: /roster/dag-NN.mp3 spelas när en lucka öppnas (skapas med
   tools/tomte_rost.py). Saknas filen läser webbläsaren upp texten i stället,
   med mörkare och långsammare röst. */

(function () {
  "use strict";

  var LAGRING = "julkalender-oppnade-v1";

  var DAGAR = [
    {
      titel: "Tomten har vaknat",
      text: "God morgon! Jag satt och putsade släden i natt och tänkte på hur mycket som hinner hända i december. Varje dag fram till julafton tittar jag in här med en liten hälsning.",
      uppdrag: "Dagens uppdrag: säg något snällt till någon du inte brukar prata med."
    },
    {
      titel: "Första snön",
      text: "Har ni fått snö än? Även om det bara är lite vitt på gräset blir hela gården en annan plats. Jag tycker bäst om snö som knarrar under stövlarna.",
      uppdrag: "Dagens uppdrag: gå ut och lyssna. Vad hör du som du inte hörde i går?"
    },
    {
      titel: "Fåglarna i kylan",
      text: "Småfåglarna har det tufft nu. Jag brukar hänga ut en talgboll i granen hemma hos mig. Då kommer dom och säger hej.",
      uppdrag: "Dagens uppdrag: rita en fågel som sitter i en buske och huttrar."
    },
    {
      titel: "Vanten som försvann",
      text: "En av mina vantar har varit borta sedan i fjol. Jag tror den ligger i en snödriva någonstans och väntar på att bli hittad. Känner du igen känslan?",
      uppdrag: "Dagens uppdrag: leta reda på en sak du trodde var borta."
    },
    {
      titel: "Pepparkakorna",
      text: "Det doftar kanel om hela verkstaden. Tomtemor bakar i form av stjärnor, hjärtan och en och annan ren som ser ut som en hund.",
      uppdrag: "Dagens uppdrag: rita den roligaste pepparkaksformen du kan hitta på."
    },
    {
      titel: "Mörkret ute",
      text: "Det är mörkt nästan hela dagen nu. Det är inte farligt, bara annorlunda. Tänd ett ljus, så blir rummet genast större.",
      uppdrag: "Dagens uppdrag: berätta om något som är mysigt när det är mörkt ute."
    },
    {
      titel: "Renarna räknar",
      text: "Jag räknade renarna i morse. Det gick bra ända till den nionde, för då ville den nionde bli kliad bakom örat i stället.",
      uppdrag: "Dagens uppdrag: räkna något i rummet ni är i. Hur många blev det?"
    },
    {
      titel: "En bok i soffan",
      text: "Ibland är det bästa som finns att krypa upp i soffan med en bok medan det snöar ute. Jag läser samma saga varje år och tycker om den lika mycket varje gång.",
      uppdrag: "Dagens uppdrag: läs en sida högt för någon."
    },
    {
      titel: "Skorna i hallen",
      text: "Hos mig står det tjugofyra par skor i hallen. Alla tomtenissar har olika stora fötter, och ingen av dem ställer tillbaka skorna där de ska stå.",
      uppdrag: "Dagens uppdrag: ställ dina skor fint. Någon blir glad, jag lovar."
    },
    {
      titel: "Stjärnan i fönstret",
      text: "Ser du stjärnan som lyser i många fönster? Den har sju uddar och snurrar långsamt. Jag brukar stanna på taket och titta på den en stund.",
      uppdrag: "Dagens uppdrag: rita en stjärna med sju uddar. Det är svårare än det låter."
    },
    {
      titel: "Luciadagen",
      text: "I dag går det tåg med ljus och sång. Jag hörde en klass sjunga så fint att en av renarna glömde bort att äta.",
      uppdrag: "Dagens uppdrag: sjung en rad ur en sång du kan. Bara en rad räcker."
    },
    {
      titel: "Paketpapper",
      text: "Jag har slagit in paket hela morgonen. Det svåraste är inte att knyta rosetten, det är att komma ihåg vad som ligger i vilket.",
      uppdrag: "Dagens uppdrag: gör en egen presentförpackning av papper och snöre."
    },
    {
      titel: "Klockan i verkstaden",
      text: "Klockan tickar fortare ju närmare vi kommer. Jag har slutat titta på den. Det går ändå alltid, och det brukar gå bra.",
      uppdrag: "Dagens uppdrag: gör något långsamt i dag. Riktigt långsamt."
    },
    {
      titel: "Ekorren vid brevlådan",
      text: "En ekorre har flyttat in i brevlådan hos grannen. Nu får posten ligga på trappan. Ingen verkar ha hjärta att säga till den.",
      uppdrag: "Dagens uppdrag: berätta om ett djur du sett på nära håll."
    },
    {
      titel: "Halvvägs",
      text: "Nu är vi halvvägs till julafton. Jag brukar stanna upp just i dag och tänka efter vad som varit bra hittills i december.",
      uppdrag: "Dagens uppdrag: säg tre saker som varit bra den här månaden."
    },
    {
      titel: "Den trasiga lyktan",
      text: "En av lyktorna i min släde har gått sönder. Jag lagade den med ståltråd och tejp, och nu lyser den nästan bättre än de andra, tycker jag.",
      uppdrag: "Dagens uppdrag: laga något i stället för att kasta det."
    },
    {
      titel: "Varm choklad",
      text: "Det finns inget bättre än varm choklad efter en lång dag i kylan. Jag tar min med en skvätt grädde, men det är ju en smaksak.",
      uppdrag: "Dagens uppdrag: gör en varm dryck och drick den långsamt."
    },
    {
      titel: "Snögubben som inte smälte",
      text: "En gång byggde barnen i en by en snögubbe som stod kvar ända till april. Jag tror nästan att den ville vara med hela vintern.",
      uppdrag: "Dagens uppdrag: rita en snögubbe med något roligt på huvudet."
    },
    {
      titel: "Listan",
      text: "Jag har en lång lista i verkstaden. Den är inte över saker, den är över barn. Alla står med. Det är faktiskt det enda som behövs.",
      uppdrag: "Dagens uppdrag: säg namnet på någon du tycker om, högt."
    },
    {
      titel: "Fyra dagar kvar",
      text: "Nu är det snart dags. Släden är lastad, renarna är rastade och jag har provat att säga \"ho ho\" så att det låter lagom. Fyra dagar kvar.",
      uppdrag: "Dagens uppdrag: rita hur du tror att släden ser ut inuti."
    },
    {
      titel: "Vintergatan",
      text: "I går kväll var himlen alldeles klar. Jag stod på taket länge och tittade upp. Det är svårt att tänka sig att det finns så mycket rymd ovanför ett vanligt hus.",
      uppdrag: "Dagens uppdrag: gå ut när det är mörkt och leta efter en stjärna."
    },
    {
      titel: "Tomtens favoritdag",
      text: "I dag är det den dag jag tycker bäst om. Det är inte den stora dagen, det är dagen innan, när allt är förberett och ingen har bråttom längre.",
      uppdrag: "Dagens uppdrag: hjälp någon med en sak som tar mindre än en minut."
    },
    {
      titel: "I morgon",
      text: "I morgon är det julafton. Jag har inte sovit mycket i natt, men det gör inget. Jag ville bara säga att jag har sett hur ni har hållit ut hela december.",
      uppdrag: "Dagens uppdrag: tacka någon som hjälpt dig i december."
    },
    {
      titel: "God jul!",
      text: "God jul! Jag åker runt hela natten och tittar in genom fönstren. Det finaste jag ser är inte paketen, det är att någon sitter uppe och väntar.",
      uppdrag: "Dagens uppdrag: berätta för någon vad du tyckte bäst om i den här kalendern."
    }
  ];

  var luckor = document.getElementById("luckor");
  var raknare = document.getElementById("raknare");
  var dialog = document.getElementById("dialog");
  var dlgDag = document.getElementById("dlg-dag");
  var dlgTitel = document.getElementById("dlg-titel");
  var dlgText = document.getElementById("dlg-text");
  var dlgUppdrag = document.getElementById("dlg-uppdrag");
  var stangKnapp = document.getElementById("stang");
  var lasUppKnapp = document.getElementById("las-upp");
  var pedagog = document.getElementById("pedagog");
  var prat = document.getElementById("prat");
  var forslag = document.getElementById("forslag");
  var skriv = document.getElementById("skriv");
  var fragaFalt = document.getElementById("fraga-falt");
  var fragorKvarText = document.getElementById("fragor-kvar");
  var mik = document.getElementById("mik");
  var mikRad = document.getElementById("mik-rad");
  var mikEtikett = mik ? mik.querySelector(".mik-text") : null;
  var mikStatus = document.getElementById("mik-status");
  var mikInfo = document.getElementById("mik-info");

  var oppnade = las();
  var allaOppnade = false;

  function las() {
    try {
      var rader = JSON.parse(localStorage.getItem(LAGRING) || "[]");
      return Array.isArray(rader) ? rader.filter(function (n) { return n >= 1 && n <= 24; }) : [];
    } catch (e) {
      return [];
    }
  }

  function spara() {
    try {
      localStorage.setItem(LAGRING, JSON.stringify(oppnade));
    } catch (e) {
      /* privat läge: luckorna öppnas ändå, men glöms när fliken stängs */
    }
  }

  /* Svensk tid oavsett enhetens inställning. */
  function nuISveridge() {
    var delar = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Stockholm", year: "numeric", month: "numeric",
        day: "numeric", hour: "2-digit", hour12: false
    }).formatToParts(new Date());
    var varde = {};
    delar.forEach(function (d) { varde[d.type] = d.value; });
    return {
      ar: parseInt(varde.year, 10),
      manad: parseInt(varde.month, 10),
      dag: parseInt(varde.day, 10),
      timme: parseInt(varde.hour, 10) % 24
    };
  }

  /* Hur många luckor som får öppnas i dag. Före 1 december: noll.
     Under december: dagens datum. Efter december: alla (man vill kunna
     spela kalendern i januari också). */
  function oppnaTillOchMed() {
    var nu = nuISveridge();
    if (nu.manad === 12) return Math.min(nu.dag, 24);
    if (nu.manad === 1) return 24;
    if (nu.manad === 11) return 0;
    return 24;
  }

  function arOppnad(n) {
    return oppnade.indexOf(n) !== -1;
  }

  function arLast(n) {
    var tillatna = oppnaTillOchMed();
    return n > tillatna;
  }

  function rita() {
    var idag = nuISveridge();
    var dagens = idag.manad === 12 ? Math.min(idag.dag, 24) : 0;

    luckor.innerHTML = "";
    for (var n = 1; n <= 24; n += 1) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lucka";
      b.textContent = String(n);
      b.dataset.nr = String(n);
      b.setAttribute("aria-label", "Lucka " + n + (arLast(n) ? " – låst" : ""));
      if (arLast(n)) {
        b.dataset.last = "ja";
        b.setAttribute("aria-disabled", "true");
      }
      if (arOppnad(n)) {
        b.dataset.oppnad = "ja";
        b.setAttribute("aria-label", "Lucka " + n + " – öppnad");
      }
      if (n === dagens && !allaOppnade) b.dataset.idag = "ja";
      li.appendChild(b);
      luckor.appendChild(li);
    }

    var tillatna = oppnaTillOchMed();
    if (tillatna === 0) {
      var kvar = dagarKvarTillForsta();
      raknare.textContent = kvar === 1 ? "1 dag kvar" : kvar + " dagar kvar";
    } else if (tillatna >= 24) {
      raknare.textContent = "Alla 24 öppna";
    } else {
      raknare.textContent = "Öppna lucka " + tillatna;
    }
  }

  function dagarKvarTillForsta() {
    var nu = nuISveridge();
    if (nu.manad !== 11) return 1;
    return 30 - nu.dag + 1;
  }

  function p(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function visa(n, spelaNu) {
    var d = DAGAR[n - 1];
    if (!d) return;
    var tomte = window.TOMTE && window.TOMTE.dagar ? window.TOMTE.dagar[n - 1] : null;
    dlgDag.textContent = n + " december";
    dlgTitel.textContent = d.titel;
    if (mikStatus) mikSager("");
    dlgText.textContent = d.text;
    dlgUppdrag.textContent = d.uppdrag;
    dlgDag.dataset.nr = String(n);
    lasUppKnapp.hidden = !harRost();

    samtal = { dag: n, kvar: 2, klar: false, fragade: [], turer: [] };
    prat.innerHTML = "";
    forslag.innerHTML = "";
    skriv.hidden = true;
    fragaFalt.value = "";
    fragorKvarText.textContent = "";

    if (window.skolappar) window.skolappar.event("round_start");

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    if (!tomte) return;
    if (spelaNu) {
      // Första gången: tomten hälsar och berättar. Frågan och knapparna kommer
      // när historien är slut, så barnet vet vad det kan fråga om.
      spelaSerie([
        { namn: "halsning-" + p(n), text: tomte.halsning },
        { namn: "dag-" + p(n), text: d.text + " " + d.uppdrag }
      ], function () {
        tomteFragar(n);
        spelaSerie([{ namn: "fraga-" + p(n), text: tomte.fraga }]);
      });
    } else {
      // Man har varit här förut: visa samtalet direkt, utan att prata först.
      tomteFragar(n);
    }
  }

  function harRost() {
    return true;   // replikerna är inspelade; saknas en fil blir det tyst
  }

  /* Tomtens röst. Varje replik är förinspelad med ElevenLabs (Malin) och ligger i
     /roster som mp3 – samma röst hela samtalet, inget API-anrop från
     webbläsaren. Saknas en fil blir det tyst och texten står kvar i rutan. */
  var ROST = "/roster/";
  var ljud = null;
  var tur = 0;               // ökar vid varje avbrott, så gamla köer dör
  var samtal = { dag: 0, kvar: 0, klar: false, fragade: [] };

  /* Spelar en replik och anropar klar() när den är slut. Saknas filen eller
     vägrar webbläsaren spela den blir det tyst – texten står kvar i rutan och
     samtalet går vidare. Ingen talsyntes. */
  function spelaEn(del, klar) {
    var minTur = tur;
    var a = new Audio(del.url || ROST + del.namn + ".mp3");
    ljud = a;
    var klart = function () {
      clearTimeout(vakt);
      a.removeEventListener("ended", klart);
      a.removeEventListener("error", fel);
      if (minTur === tur && klar) klar();
    };
    var fel = function () {
      clearTimeout(vakt);
      a.removeEventListener("ended", klart);
      a.removeEventListener("error", fel);
      if (minTur !== tur) return;
      ljud = null;
      if (klar) klar();       // tyst: texten syns redan
    };
    // Om varken "ended" eller något annat hör av sig (en del webbläsare i
    // headless-läge, eller en ljudfil som fastnar) går samtalet vidare ändå.
    var vakt = setTimeout(function () {
      if (minTur !== tur) return;
      klart();
    }, 30000);
    a.addEventListener("ended", klart);
    a.addEventListener("error", fel);
    var p = a.play();
    if (p && typeof p.catch === "function") p.catch(fel);
  }

  /* Tomten pratar alltid klart: kommer en ny replik (t.ex. "Läs upp" igen)
     medan han pratar, väntar den tills han är klar. Bara en replik väntar –
     den senaste. stoppa() (stäng luckan, mikrofonen) tystar och tömmer. */
  var serieNu = false, serieVantar = null;

  function spelaSerie(delar, klar) {
    if (serieNu) {
      serieVantar = { delar: delar, klar: klar };
      return;
    }
    stoppa();
    serieNu = true;
    var minTur = tur;
    var i = 0;
    var nasta = function () {
      if (minTur !== tur) return;
      if (i >= delar.length) {
        serieNu = false;
        var v = serieVantar;
        serieVantar = null;
        if (klar) klar();
        if (v) spelaSerie(v.delar, v.klar);
        return;
      }
      var del = delar[i];
      i += 1;
      spelaEn(del, nasta);
    };
    if (!delar.length) {
      serieNu = false;
      if (klar) klar();
      return;
    }
    nasta();
  }

  function tomteFragar(n) {
    var tomte = window.TOMTE.dagar[n - 1];
    bubbla("tomte", tomte.fraga);
    visaForslag(n);
    skriv.hidden = false;
    fragorKvarText.textContent = "Du kan fråga tomten två saker.";
  }

  function visaForslag(n) {
    var tomte = window.TOMTE.dagar[n - 1];
    forslag.innerHTML = "";
    var lista = document.createElement("div");
    lista.className = "chips-fragor";
    tomte.svar.forEach(function (s, i) {
      if (samtal.fragade.indexOf(i) !== -1) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fraga-knapp";
      b.textContent = s.q;
      b.addEventListener("click", function () {
        samtal.fragade.push(i);
        stallFraga(n, s.q, s.s, "svar-" + p(n) + "-" + (i + 1));
      });
      lista.appendChild(b);
    });
    if (lista.children.length) forslag.appendChild(lista);
  }

  function bubbla(vem, text) {
    var rad = document.createElement("p");
    rad.className = "bubbla bubbla-" + vem;
    var etikett = document.createElement("span");
    etikett.className = "bubbla-vem";
    etikett.textContent = vem === "tomte" ? "Tomten" : "Du";
    rad.appendChild(etikett);
    rad.appendChild(document.createTextNode(text));
    prat.appendChild(rad);
    if (typeof rad.scrollIntoView === "function") {
      rad.scrollIntoView({ block: "nearest" });
    }
    return rad;
  }

  function stallFraga(n, fraga, svar, ljudnamn, url, redanFragat) {
    if (samtal.klar || samtal.kvar <= 0) return;
    samtal.kvar -= 1;
    if (!redanFragat) bubbla("barn", fraga);
    forslag.innerHTML = "";
    skriv.hidden = true;
    samtal.turer.push({ role: "user", content: fraga }, { role: "assistant", content: svar });
    var rad = bubbla("tomte", svar);
    rad.classList.add("sager");
    spelaSerie([{ namn: ljudnamn, text: svar, url: url }], function () {
      if (url && window.URL && URL.revokeObjectURL) URL.revokeObjectURL(url);
      rad.classList.remove("sager");
      if (samtal.kvar > 0) {
        visaForslag(n);
        skriv.hidden = false;
        fragorKvarText.textContent = "Du kan fråga en sak till.";
      } else {
        avsluta(n);
      }
    });
  }

  function avsluta(n) {
    samtal.klar = true;
    if (window.skolappar) window.skolappar.event("round_done");
    forslag.innerHTML = "";
    skriv.hidden = true;
    var tomte = window.TOMTE.dagar[n - 1];
    bubbla("tomte", tomte.slut);
    fragorKvarText.textContent = "Tomten har bråttom nu. Vi ses i morgon.";
    spelaSerie([{ namn: "slut-" + p(n), text: tomte.slut }]);
  }

  /* Nyckelord → svar. Barn stavar som de stavar, så vi jamför ord för ord
     utan skiljetecken och accenter. */
  function forenkla(s) {
    return String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9åäö ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function traffOrd(ord, nyckel) {
    if (ord === nyckel) return true;
    if (nyckel.length < 3) return false;
    if (ord.indexOf(nyckel) === 0) return true;    // ren → renar
    if (ord.length >= 3 && nyckel.indexOf(ord) === 0) return true;  // renarna → ren
    return false;
  }

  var STOPP = ["kan", "vad", "hur", "var", "vem", "vilken", "vilket", "vilka", "har", "det", "den", "jag",
    "din", "ditt", "dina", "dig", "när", "nar", "varför", "varfor", "finns", "gör", "gor", "och", "som",
    "med", "till", "för", "for", "från", "fran", "inte", "man", "ska", "vill", "brukar", "tomten", "tomte",
    "dom", "de", "ni", "er", "era", "får", "far", "mycket", "många", "manga", "någon", "nagon", "något", "nagot"];

  function matchaFraga(n, text) {
    var tomte = window.TOMTE;
    var q = forenkla(text);
    // Små frågeord ("kan", "vad", "har") säger inget om vad frågan handlar om –
    // de fick förut "Kan pingviner flyga?" att låta som "Kan du flyga?".
    var ord = q.split(" ").filter(function (o) { return o.length > 2 && STOPP.indexOf(o) === -1; });
    var bast = null;
    var bastPoang = 0;

    tomte.dagar[n - 1].svar.forEach(function (s, i) {
      var poang = 0;
      var m = forenkla(s.q).split(" ");
      ord.forEach(function (o) {
        if (m.indexOf(o) !== -1) poang += 2;
      });
      if (poang > bastPoang) {
        bastPoang = poang;
        bast = { svar: s.s, namn: "svar-" + p(n) + "-" + (i + 1) };
      }
    });

    tomte.ovrigt.forEach(function (o, i) {
      var poang = 0;
      o.nyckel.forEach(function (ny) {
        var k = forenkla(ny);
        if (!k) return;
        if (k.indexOf(" ") !== -1) {
          if (q.indexOf(k) !== -1) poang += 3;
          return;
        }
        ord.some(function (ordet) {
          if (traffOrd(ordet, k)) {
            poang += 3;
            return true;
          }
          return false;
        });
      });
      if (poang > bastPoang) {
        bastPoang = poang;
        bast = { svar: o.svar, namn: "ovrigt-" + (i + 1) };
      }
    });

    return bast || { svar: tomte.vetinte, namn: "vetinte" };
  }

  function stoppa() {
    tur += 1;
    serieNu = false;
    serieVantar = null;
    if (ljud) {
      try { ljud.pause(); } catch (e) {}
      ljud = null;
    }
  }

  function stang() {
    stoppa();
    slutaLyssna();
    if (mikStatus) mikSager("");
    if (dialog.open && typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  luckor.addEventListener("click", function (e) {
    var knapp = e.target.closest(".lucka");
    if (!knapp) return;
    var n = parseInt(knapp.dataset.nr, 10);
    if (arLast(n) && !allaOppnade) {
      // Låst lucka: säg när den öppnas i stället för att ingenting hända.
      raknare.textContent = "Lucka " + n + " öppnas i december";
      return;
    }
    var ny = !arOppnad(n);
    if (ny) {
      oppnade.push(n);
      spara();
      rita();
    }
    // Tomten säger sin hälsning när luckan öppnas – inte när man tittar tillbaka.
    visa(n, ny);
  });

  stangKnapp.addEventListener("click", stang);
  lasUppKnapp.addEventListener("click", function () {
    var n = parseInt(dlgDag.dataset.nr || "1", 10);
    var d = DAGAR[n - 1];
    var tomte = window.TOMTE && window.TOMTE.dagar ? window.TOMTE.dagar[n - 1] : null;
    if (!tomte) {
      if (d) spelaSerie([{ namn: "dag-" + p(n), text: d.text + " " + d.uppdrag }]);
      return;
    }
    spelaSerie([
      { namn: "halsning-" + p(n), text: tomte.halsning },
      { namn: "dag-" + p(n), text: d.text + " " + d.uppdrag },
      { namn: "fraga-" + p(n), text: tomte.fraga }
    ]);
  });

  /* Frågor som tomten inte har ett inspelat svar på går till appens egen AI hos
     Shipholm (POST /ai/julkalender, instruktionen till modellen sätts av ägaren
     med enable_web_ai) och svaret läses upp (POST /speak). Inget sparas där.
     Går något fel säger tomten sitt inspelade "vet inte". */
  var API = "https://api.shipholm.com";
  var AI_ROST = "omni";

  function kontext() {
    var n = samtal.dag;
    var d = DAGAR[n - 1];
    var t = window.TOMTE.dagar[n - 1];
    var sagt = [t.halsning, d.text, d.uppdrag, t.fraga].join(" ");
    return [{ role: "assistant", content: sagt }].concat(samtal.turer.slice(-6));
  }

  function postJson(vag, body) {
    return fetch(API + vag, {
      method: "POST", credentials: "omit",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
  }

  /* Svaret som ljud: en blob-adress, eller null (då står bara texten kvar). */
  function rostFor(text) {
    return postJson("/speak", { text: text, voice: AI_ROST })
      .then(function (r) { return r.ok ? r.blob() : null; })
      .then(function (b) { return b ? URL.createObjectURL(b) : null; })
      .catch(function () { return null; });
  }

  function vetInte(n, fraga, redanFragat) {
    stallFraga(n, fraga, window.TOMTE.vetinte, "vetinte", null, redanFragat);
  }

  /* Barnets fråga syns direkt; tomten "tänker" medan svaret hämtas. */
  function tanker(fraga, redanFragat) {
    if (!redanFragat) bubbla("barn", fraga);
    forslag.innerHTML = "";
    skriv.hidden = true;
    var rad = bubbla("tomte", "Hmm, låt mig tänka …");
    rad.classList.add("tanker");
    return rad;
  }

  function svaraMedAI(n, fraga, svar, redanFragat) {
    var rad = tanker(fraga, redanFragat);
    var text = svar ? Promise.resolve(svar) : postJson("/ai/julkalender", {
      messages: kontext().concat([{ role: "user", content: fraga }])
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (b) { return b && b.text ? b.text : null; })
      .catch(function () { return null; });
    text.then(function (t) {
      if (!t) { rad.remove(); vetInte(n, fraga, true); return; }
      t = String(t).trim();
      rostFor(t).then(function (url) {
        if (samtal.dag !== n || samtal.klar) return;
        rad.remove();
        stallFraga(n, fraga, t, "ai", url, true);
      });
    });
  }

  /* En fråga från barnet, oavsett om den skrevs eller sades. */
  function fragaText(text) {
    text = String(text || "").trim();
    if (!text) return false;
    if (!window.TOMTE || samtal.klar || samtal.kvar <= 0) return false;
    fragaFalt.value = "";
    var traff = matchaFraga(samtal.dag, text);
    if (traff.namn === "vetinte" && window.fetch) {
      svaraMedAI(samtal.dag, text);
      return true;
    }
    stallFraga(samtal.dag, text, traff.svar, traff.namn);
    return true;
  }

  skriv.addEventListener("submit", function (e) {
    e.preventDefault();
    fragaText(fragaFalt.value);
  });

  /* Röst: barnet trycker på mikrofonen och pratar i stället för att skriva.
     Vi använder webbläsarens egen tolkning (svenska), så inget ljud går till
     vår server, ingen nyckel behövs och inget spelas in. Saknas stödet visas
     ingen mikrofon alls och skrivfältet fungerar som förut. */
  var Rost = window.SpeechRecognition || window.webkitSpeechRecognition;
  var lyssnar = null;

  function mikSager(text) {
    mikStatus.textContent = text;
    mikStatus.hidden = !text;
  }

  function mikLage(pa) {
    mik.setAttribute("aria-pressed", pa ? "true" : "false");
    if (mikEtikett) mikEtikett.textContent = pa ? "Lyssnar … prata nu" : "Säg din fråga";
  }

  function slutaLyssna() {
    var r = lyssnar;
    lyssnar = null;
    mikLage(false);
    if (r) {
      try { r.stop(); } catch (e) { /* redan stoppad */ }
    }
  }

  function lyssna() {
    if (!Rost) return;
    if (lyssnar) { slutaLyssna(); return; }
    if (!window.TOMTE || samtal.klar || samtal.kvar <= 0) return;

    // Tysta tomten först, annars hör mikrofonen hans egen röst.
    stoppa();

    var r = new Rost();
    r.lang = "sv-SE";
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    lyssnar = r;
    mikLage(true);
    mikSager("");

    var hortText = "";
    var vakt = setTimeout(function () {
      mikSager("Jag hörde inget. Tryck igen och prata lite högre.");
      slutaLyssna();
    }, 12000);

    r.onresult = function (e) {
      var slutlig = "";
      var pagaende = "";
      for (var i = e.resultIndex; i < e.results.length; i += 1) {
        var bit = e.results[i][0].transcript;
        if (e.results[i].isFinal) slutlig += bit;
        else pagaende += bit;
      }
      hortText = (slutlig || pagaende || hortText).trim();
      if (hortText) fragaFalt.value = hortText;
      if (slutlig) {
        clearTimeout(vakt);
        mikSager("");
        setTimeout(function () {
          slutaLyssna();
          fragaText(hortText);
        }, 150);
      }
    };

    r.onerror = function (e) {
      clearTimeout(vakt);
      lyssnar = null;
      mikLage(false);
      var kod = e && e.error;
      if (kod === "not-allowed" || kod === "service-not-allowed") {
        // Knappen blir kvar så att ett försök till går att göra (tillstånd kan
        // ändras i webbläsarens inställningar), men vi säger hur läget är.
        mikSager("Mikrofonen är avstängd. Skriv i stället.");
      } else if (kod === "no-speech") {
        mikSager("Jag hörde inget. Tryck igen och prata lite högre.");
      } else if (kod === "network") {
        mikSager("Rösten behöver nät. Skriv i stället.");
      } else {
        mikSager("Det gick inte att lyssna. Skriv i stället.");
      }
    };

    r.onend = function () {
      clearTimeout(vakt);
      lyssnar = null;
      mikLage(false);
    };

    try {
      r.start();
    } catch (e) {
      lyssnar = null;
      mikLage(false);
      mikSager("Det gick inte att lyssna. Skriv i stället.");
    }
  }

  /* Mikrofonen med Shipholms tal (talk.js): inspelningen tolkas i Sverige och
     raderas, AI:n svarar på det som hördes. Har tomten ett inspelat svar på
     frågan används det i stället. Tryck för att börja, tryck igen när du är klar. */
  var Talk = window.ShipholmTalk;
  var kanSpela = !!(Talk && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var inspelning = null;

  function talkSluta() {
    var r = inspelning;
    inspelning = null;
    mikLage(false);
    if (r && r.cancel) { try { r.cancel(); } catch (e) {} }
  }

  function talkLyssna() {
    if (inspelning && inspelning !== "startar") {
      var r = inspelning;
      inspelning = null;
      mikLage(false);
      var n = samtal.dag;
      mikSager("Tomten lyssnar på din fråga …");
      r.ask({ messages: kontext(), speak: false }).then(function (svar) {
        mikSager("");
        if (samtal.dag !== n || samtal.klar || samtal.kvar <= 0) return;
        if (!svar || svar.silent || !svar.heard) {
          mikSager("Jag hörde inget. Tryck igen och prata lite högre.");
          return;
        }
        var traff = matchaFraga(n, svar.heard);
        if (traff.namn !== "vetinte") { stallFraga(n, svar.heard, traff.svar, traff.namn); return; }
        svaraMedAI(n, svar.heard, svar.text);
      }).catch(function (e) {
        mikSager(e && e.status === 429 ? "Tomten har pratat mycket i dag. Skriv i stället."
          : "Det gick inte att lyssna. Skriv i stället.");
      });
      return;
    }
    if (inspelning) return;
    if (!window.TOMTE || samtal.klar || samtal.kvar <= 0) return;
    stoppa();                         // tysta tomten, annars hör mikrofonen honom
    inspelning = "startar";
    mikSager("");
    Talk.start({ maxSeconds: 12 }).then(function (r) {
      if (inspelning !== "startar") { r.cancel(); return; }
      inspelning = r;
      mikLage(true);
      if (mikEtikett) mikEtikett.textContent = "Lyssnar … tryck när du är klar";
    }).catch(function () {
      inspelning = null;
      mikLage(false);
      mikSager("Mikrofonen är avstängd. Skriv i stället.");
    });
  }

  if (kanSpela) {
    mik.addEventListener("click", talkLyssna);
    mikRad.hidden = false;
    if (mikInfo) {
      mikInfo.textContent = Talk.notice;
      mikInfo.hidden = false;
    }
  } else if (Rost) {
    mik.addEventListener("click", lyssna);
    mikRad.hidden = false;
  }
  dialog.addEventListener("close", function () { stoppa(); slutaLyssna(); talkSluta(); });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) stang();
  });

  pedagog.addEventListener("click", function () {
    if (!allaOppnade) {
      allaOppnade = true;
      pedagog.textContent = "Visa bara dagens luckor";
      raknare.textContent = "Alla 24 öppna";
    } else {
      allaOppnade = false;
      pedagog.textContent = "Visa alla luckor";
      raknare.textContent = "";
    }
    Array.prototype.forEach.call(luckor.querySelectorAll(".lucka"), function (b) {
      if (allaOppnade) {
        delete b.dataset.last;
        b.removeAttribute("aria-disabled");
      } else if (arLast(parseInt(b.dataset.nr, 10))) {
        b.dataset.last = "ja";
        b.setAttribute("aria-disabled", "true");
      }
    });
    if (!allaOppnade) rita();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", rita);
  } else {
    rita();
  }
})();