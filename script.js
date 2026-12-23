// =====================================================
//  HIER ANPASSEN: ein Eintrag pro Kapitel
//  datei = MP3 im Ordner "audio", bild = Bild im Ordner "bilder"
// =====================================================
var TITEL_DER_GESCHICHTE = "Der Hobbit";

var kapitel = [
  { titel: "Intro",     datei: "audio/kapitel0.mp3", bild: "bilder/kapitel0.jpg" },
  { titel: "Erstes Kapitel - Ein unterwartetes Fest",      datei: "audio/kapitel1.mp3", bild: "bilder/kapitel1.jpg" },
  { titel: "Zweites Kapitel - Hammelbraten",      datei: "audio/kapitel2.mp3", bild: "bilder/kapitel2.jpg" },
  { titel: "Drittes Kapitel - Eine kurze Rast",      datei: "audio/kapitel3.mp3", bild: "bilder/kapitel3.jpg" },
  { titel: "Viertes Kapitel - Drüber hin und unten durch",      datei: "audio/kapitel4.mp3", bild: "bilder/kapitel4.jpg" },
  { titel: "Fünftes Kapitel - Rätsel im Dunkeln",      datei: "audio/kapitel5.mp3", bild: "bilder/kapitel5.jpg" },
  { titel: "Sechstes Kapitel - Aus der Pfanne ins Feuer",      datei: "audio/kapitel6.mp3", bild: "bilder/kapitel6.jpg" },
  { titel: "Siebentes Kapitel - Ein seltsames Quartier",      datei: "audio/kapitel7.mp3", bild: "bilder/kapitel7.jpg" },
  { titel: "Achtes Kapitel - Fliegen und Spinnen",      datei: "audio/kapitel8.mp3", bild: "bilder/kapitel8.jpg" },
  { titel: "Neuntes Kapitel - Fässer unverzollt",      datei: "audio/kapitel9.mp3", bild: "bilder/kapitel9.jpg" },
  { titel: "Zehntes Kapitel - Ein begeisterter Empfang",      datei: "audio/kapitel10.mp3", bild: "bilder/kapitel10.jpg" },
  { titel: "Elftes Kapitel - Auf der Türschwelle",      datei: "audio/kapitel11.mp3", bild: "bilder/kapitel11.jpg" },
  { titel: "Zwölftes Kapitel - Aus gutunterrichteter Quelle",      datei: "audio/kapitel12.mp3", bild: "bilder/kapitel12.jpg" },
  { titel: "Dreizehntes Kapitel - Nicht daheim",      datei: "audio/kapitel13.mp3", bild: "bilder/kapitel13.jpg" },
  { titel: "Vierzehntes Kapitel - Feuer und Wasser",      datei: "audio/kapitel14.mp3", bild: "bilder/kapitel14.jpg" },
  { titel: "Fünfzehntes Kapitel - Die Wolken sammeln sich",      datei: "audio/kapitel15.mp3", bild: "bilder/kapitel15.jpg" },
  { titel: "Sechszehntes Kapitel - Ein Dieb in der Nacht",      datei: "audio/kapitel16.mp3", bild: "bilder/kapitel16.jpg" },
  { titel: "Siebzehntes Kapitel - Die Wolken bersten",      datei: "audio/kapitel17.mp3", bild: "bilder/kapitel17.jpg" },
  { titel: "Achtzehntes Kapitel - Der Rückweg",      datei: "audio/kapitel18.mp3", bild: "bilder/kapitel18.jpg" },
  { titel: "Neunzehntes Kapitel - Die letzte Etappe",      datei: "audio/kapitel19.mp3", bild: "bilder/kapitel19.jpg" },


];
// =====================================================


var audio = document.getElementById("audio");
var liste = document.getElementById("liste");
var anzeige = document.getElementById("aktuell");
var bgA = document.getElementById("bgA");
var bgB = document.getElementById("bgB");
var vorne = bgA;   // welche Hintergrund-Ebene gerade sichtbar ist
var nr = -1;       // aktuelles Kapitel

// Kapitelliste aufbauen
kapitel.forEach(function (k, i) {
  var li = document.createElement("li");
  var b = document.createElement("button");
  b.textContent = k.titel;
  b.onclick = function () { spiele(i, 0); };
  li.appendChild(b);
  liste.appendChild(li);
});

// Hintergrund sanft wechseln
function setzeHintergrund(bild) {
  var hinten = (vorne === bgA) ? bgB : bgA;
  hinten.style.backgroundImage = "url('" + bild + "')";
  hinten.classList.remove("unsichtbar");
  vorne.classList.add("unsichtbar");
  vorne = hinten;
}

// Kapitel laden (und abspielen)
function lade(i, startzeit, abspielen) {
  if (i < 0 || i >= kapitel.length) return;
  nr = i;
  var k = kapitel[i];

  audio.src = k.datei;
  if (startzeit) {
    audio.addEventListener("loadedmetadata", function f() {
      audio.currentTime = startzeit;
      audio.removeEventListener("loadedmetadata", f);
    });
  }
  if (abspielen) audio.play();

  anzeige.textContent = k.titel;
  setzeHintergrund(k.bild);
  document.title = k.titel + " – " + TITEL_DER_GESCHICHTE;

  var knoepfe = liste.querySelectorAll("button");
  for (var j = 0; j < knoepfe.length; j++) {
    knoepfe[j].classList.toggle("aktiv", j === i);
  }

  // Anzeige & Tasten auf dem Sperrbildschirm
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: k.titel,
      artist: TITEL_DER_GESCHICHTE,
      artwork: [{ src: k.bild, sizes: "512x512" }]
    });
  }
}

function spiele(i, startzeit) { lade(i, startzeit, true); }

// Nach Kapitelende automatisch weiter (funktioniert auch bei gesperrtem Bildschirm)
audio.addEventListener("ended", function () {
  if (nr + 1 < kapitel.length) spiele(nr + 1, 0);
});

// Sperrbildschirm-Tasten: vor / zurück
if ("mediaSession" in navigator) {
  navigator.mediaSession.setActionHandler("nexttrack", function () { spiele(nr + 1, 0); });
  navigator.mediaSession.setActionHandler("previoustrack", function () { spiele(nr - 1, 0); });
}

// Hörposition merken, damit man später weiterhören kann
audio.addEventListener("timeupdate", function () {
  try { localStorage.setItem("hoerstand", JSON.stringify({ nr: nr, zeit: audio.currentTime })); } catch (e) {}
});

// Beim Öffnen: letzten Stand laden (ohne automatisch zu starten)
var stand = null;
try { stand = JSON.parse(localStorage.getItem("hoerstand")); } catch (e) {}
if (stand && stand.nr >= 0 && stand.nr < kapitel.length) {
  lade(stand.nr, stand.zeit, false);
} else {
  setzeHintergrund(kapitel[0].bild);
}
