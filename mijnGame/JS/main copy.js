//VARIABELEN
var schermGrootte = 630;
var vakGrootte = schermGrootte / 9;   // 70 pixels per vak
var spelerBlauw;
var spelerRood;
var aanZet;                  // de speler die nu aan de beurt is
var tegenstander;            // de andere speler
var winnaar = null;
var muren = [];              // alle geplaatste muren: { kolom, rij, richting }
var zetten = [];             // de vakken waar de speler aan de beurt heen mag
var gekozenMuur = null;      // de muur die onder de muis hangt
var bezocht = [];            // hulplijst voor de routecontrole
var stapX = [0, 0, -1, 1];   // de vier richtingen: omhoog, omlaag, links, rechts
var stapY = [-1, 1, 0, 0];

//KLASSE
class Speler {
  constructor(naam, rij, doelRij, r, g, b) {
    this.naam = naam; this.kolom = 4; this.rij = rij; this.doelRij = doelRij;
    this.r = r; this.g = g; this.b = b; this.muren = 10;
  }
  teken() {
    fill(this.r, this.g, this.b);
    stroke(255);
    ellipse(this.kolom * vakGrootte + 35, this.rij * vakGrootte + 35, 50, 50);
  }
}

//STARTEN
function setup() {
  createCanvas(schermGrootte, schermGrootte);
  nieuwSpel();
}
function nieuwSpel() {
  spelerBlauw = new Speler("Blauw", 8, 0, 100, 150, 255);
  spelerRood = new Speler("Rood", 0, 8, 255, 100, 100);
  aanZet = spelerBlauw; tegenstander = spelerRood;
  winnaar = null; muren = [];
}

//TEKENEN
function draw() {
  background(0);
  zetten = [];
  gekozenMuur = null;
  if (winnaar == null) { berekenZetten(); berekenMuur(); }
  tekenBord();
  tekenZetten();
  tekenMuren();
  spelerBlauw.teken(); spelerRood.teken();
  tekenTekst();
}
function tekenBord() {
  stroke("grey");
  for (var rij = 0; rij < 9; rij++) {
    for (var kolom = 0; kolom < 9; kolom++) {
      noFill();
      if (rij == 0) { fill(255, 100, 100, 100); }      // Blauwe rij
      if (rij == 8) { fill(100, 150, 255, 100); }      // Rode rij
      rect(kolom * vakGrootte, rij * vakGrootte, vakGrootte, vakGrootte);
    }
  }
}
function tekenZetten() {
  noStroke();
  fill(aanZet.r, aanZet.g, aanZet.b, 110);
  for (var i = 0; i < zetten.length; i++) {
    ellipse(zetten[i].kolom * vakGrootte + 35, zetten[i].rij * vakGrootte + 35, 25, 25);
  }
}
function tekenMuren() {
  fill(45, 30, 20);
  for (var i = 0; i < muren.length; i++) { tekenMuur(muren[i]); }
  fill(aanZet.r, aanZet.g, aanZet.b, 180);             // voorbeeldmuur onder de muis
  if (gekozenMuur != null) { tekenMuur(gekozenMuur); }
}
function tekenMuur(muur) {
  noStroke();
  if (muur.richting == "H") { rect(muur.kolom * vakGrootte + 4, muur.rij * vakGrootte - 5, vakGrootte * 2 - 8, 10); }
  else { rect(muur.kolom * vakGrootte - 5, muur.rij * vakGrootte + 4, 10, vakGrootte * 2 - 8); }
}
function tekenTekst() {
  textAlign(CENTER, CENTER);
  noStroke();
  if (winnaar == null) {
    fill(0, 180); rect(width / 2 - 190, 10, 380, 32);
    fill(aanZet.r, aanZet.g, aanZet.b); textSize(15);
    text("Beurt: " + aanZet.naam + " | Muren - Blauw: " + spelerBlauw.muren + " | Rood: " + spelerRood.muren, width / 2, 26);
  } else {
    fill(0, 190); rect(0, 0, width, height);
    fill(winnaar.r, winnaar.g, winnaar.b); textSize(36);
    text("Speler " + winnaar.naam + " wint!", width / 2, height / 2 - 15);
    fill(255); textSize(18);
    text("Klik om opnieuw te spelen", width / 2, height / 2 + 25);
  }
}

//LOPEN
function magLopen(kolom, rij, dx, dy) {
  if (kolom + dx < 0 || kolom + dx > 8 || rij + dy < 0 || rij + dy > 8) { return false; }
  var lijnKolom = kolom;         // over welke rasterlijn gaat de stap?
  var lijnRij = rij;
  if (dx == 1) { lijnKolom = kolom + 1; }
  if (dy == 1) { lijnRij = rij + 1; }
  for (var i = 0; i < muren.length; i++) {
    var m = muren[i];            // verticale muur blokkeert links/rechts, horizontale muur omhoog/omlaag
    if (dy == 0 && m.richting == "V" && m.kolom == lijnKolom && (m.rij == rij || m.rij == rij - 1)) { return false; }
    if (dx == 0 && m.richting == "H" && m.rij == lijnRij && (m.kolom == kolom || m.kolom == kolom - 1)) { return false; }
  }
  return true;
}
function berekenZetten() {
  for (var i = 0; i < 4; i++) {
    var k = aanZet.kolom + stapX[i];
    var r = aanZet.rij + stapY[i];
    if (magLopen(aanZet.kolom, aanZet.rij, stapX[i], stapY[i])) {
      if (k == tegenstander.kolom && r == tegenstander.rij) { springOver(k, r, stapX[i], stapY[i]); }
      else { zetten.push({ kolom: k, rij: r }); }
    }
  }
}
// De tegenstander staat in vak (k, r). Je mag recht over hem heen, of anders schuin langs hem.
function springOver(k, r, dx, dy) {
  if (magLopen(k, r, dx, dy)) { zetten.push({ kolom: k + dx, rij: r + dy }); return; }
  var eerste = 0;                // opzij = omhoog en omlaag (richting 0 en 1)
  if (dx == 0) { eerste = 2; }   // opzij = links en rechts (richting 2 en 3)
  for (var j = eerste; j <= eerste + 1; j++) {
    if (magLopen(k, r, stapX[j], stapY[j])) { zetten.push({ kolom: k + stapX[j], rij: r + stapY[j] }); }
  }
}
// ===== MUREN =====
// Hoe ver liggen twee getallen uit elkaar?
function afstand(a, b) {
  if (a > b) { return a - b; }
  return b - a;
}
// Zoek de rasterlijn die het dichtst bij de muis ligt en maak daar een muur
function berekenMuur() {
  if (aanZet.muren == 0 || mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) { return; }
  var lijnKolom = round(mouseX / vakGrootte);
  var lijnRij = round(mouseY / vakGrootte);
  var muur = null;
  if (afstand(mouseY, lijnRij * vakGrootte) < 15 && lijnRij >= 1 && lijnRij <= 8) {
    muur = { kolom: constrain(floor(mouseX / vakGrootte), 0, 7), rij: lijnRij, richting: "H" };
  } else if (afstand(mouseX, lijnKolom * vakGrootte) < 15 && lijnKolom >= 1 && lijnKolom <= 8) {
    muur = { kolom: lijnKolom, rij: constrain(floor(mouseY / vakGrootte), 0, 7), richting: "V" };
  }
  if (muur != null && isGeldigeMuur(muur)) { gekozenMuur = muur; }
}
// Overlappen of kruisen twee muren elkaar?
function botsen(a, b) {
  if (a.richting == "H" && b.richting == "H") { return a.rij == b.rij && b.kolom >= a.kolom - 1 && b.kolom <= a.kolom + 1; }
  if (a.richting == "V" && b.richting == "V") { return a.kolom == b.kolom && b.rij >= a.rij - 1 && b.rij <= a.rij + 1; }
  if (a.richting == "H") { return b.kolom == a.kolom + 1 && b.rij == a.rij - 1; }   // kruisen
  return a.kolom == b.kolom + 1 && a.rij == b.rij - 1;
}
function isGeldigeMuur(nieuw) {
  for (var i = 0; i < muren.length; i++) {      // 1. geen muur raken of kruisen
    if (botsen(nieuw, muren[i])) { return false; }
  }
  muren.push(nieuw);                            // 2. beide spelers moeten hun doel nog kunnen halen
  var geldig = heeftRoute(spelerBlauw) && heeftRoute(spelerRood);
  muren.pop();
  return geldig;
}
function heeftRoute(speler) {
  bezocht = [];
  return zoekRoute(speler.kolom, speler.rij, speler.doelRij);
}
// Recursie: probeer vanaf dit vak alle buren, tot de doelrij bereikt is
function zoekRoute(kolom, rij, doelRij) {
  if (rij == doelRij) { return true; }
  bezocht[rij * 9 + kolom] = true;
  for (var i = 0; i < 4; i++) {
    var k = kolom + stapX[i];
    var r = rij + stapY[i];
    if (magLopen(kolom, rij, stapX[i], stapY[i]) && bezocht[r * 9 + k] != true && zoekRoute(k, r, doelRij)) { return true; }
  }
  return false;
}
//MUIS
function touchStarted() {
  if (winnaar != null) { nieuwSpel(); return; }
  var kolom = floor(mouseX / vakGrootte);
  var rij = floor(mouseY / vakGrootte);
  var gedaan = false;
  for (var i = 0; i < zetten.length; i++) {      // geklikt op een toegestane zet?
    if (zetten[i].kolom == kolom && zetten[i].rij == rij) { aanZet.kolom = kolom; aanZet.rij = rij; gedaan = true; }
  }
  if (gedaan == false && gekozenMuur != null) {  // anders: muur plaatsen
    muren.push(gekozenMuur);
    aanZet.muren = aanZet.muren - 1;
    gedaan = true;
  }
  if (aanZet.rij == aanZet.doelRij) { winnaar = aanZet; }
  else if (gedaan) { var tijdelijk = aanZet; aanZet = tegenstander; tegenstander = tijdelijk; }   // wissel van beurt
}
