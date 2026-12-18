var vak = 70;
var blauw, rood, speler, tegenstander;
var muren = [];
var zetten = [];
var winnaar = false;
var scherm = 0; // 0 startscherm, 1 tutorial, 2 echt spel
var vorigScherm = 0; // Onthoudt het scherm van voor de tutorial zodat terugschakelen kan

// GELUID (LAADT UIT DE MAP 'sound')
var geluidAan = false;
var muziek = new Audio("sounds/achtergrondmuziek.mp3");
muziek.loop = true;

class Speler {
  constructor(naam, rij, doel, kleur) {
    this.naam = naam;
    this.kolom = 4;
    this.rij = rij;
    this.doel = doel;
    this.kleur = kleur;
    this.muren = 10;
  }
  teken() {
    fill(this.kleur);
    stroke(255);
    ellipse(this.kolom * vak + 35, this.rij * vak + 35, 50);
  }
}

//canvas, de knoppen en de spelstaat
function setup() {
  var c = createCanvas(630, 630);
  var maat = min(windowWidth, windowHeight);
  c.elt.style.width = maat + "px";
  c.elt.style.height = maat + "px";
  c.position((windowWidth - maat) / 2, (windowHeight - maat) / 2);
  document.body.style.background = "black";

  // geluidsknop
  var knop = createButton("Pausemusic");
  knop.position(windowWidth - 500, windowHeight - 100);
  knop.style("font-size", "24px");
  knop.style("background", "#222");
  knop.style("color", "white");
  knop.style("border", "1px solid white");
  knop.style("border-radius", "8px");
  knop.style("padding", "8px 12px");
  knop.style("cursor", "pointer");
  knop.mousePressed(function () {
    geluidAan = !geluidAan;
    if (geluidAan) {
      muziek.play();
      knop.html("Playmusic");
    } else {
      muziek.pause();
      knop.html("Pausemusic");
    }
  });

  // tutorialknap
  var tutorialKnop = createButton("Tutorial");
  tutorialKnop.position(windowWidth - 500, windowHeight - 165);
  tutorialKnop.style("font-size", "24px");
  tutorialKnop.style("background", "#222");
  tutorialKnop.style("color", "white");
  tutorialKnop.style("border", "1px solid white");
  tutorialKnop.style("border-radius", "8px");
  tutorialKnop.style("padding", "8px 12px");
  tutorialKnop.style("cursor", "pointer");
  tutorialKnop.mousePressed(function () {
    if (scherm == 1) {
      scherm = vorigScherm == 1 ? 2 : vorigScherm;
    } else {
      vorigScherm = scherm;
      scherm = 1;
    }
  });

  nieuwSpel();
}

// Alles reseten voor nieuw potje
function nieuwSpel() {
  blauw = new Speler("Blauw", 8, 0, "blue");
  rood = new Speler("Rood", 0, 8, "red");
  speler = blauw;
  tegenstander = rood;
  muren = [];
  winnaar = false;
}

// Hoofdlus: tekent het aan het gebruiken scherm
function draw() {
  background(0);

  // 0: STARTSCHERM
  if (scherm == 0) {
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(50);
    text("Barricade", 315, 270);

    // Knipperende startmelding
    if (frameCount % 60 < 30) {
      textSize(20);
      text("Druk op SPATIE om te starten", 315, 340);
    }
    return;
  }

  // 1 tutorial scherm
  if (scherm == 1) {
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(32);
    text("SPELREGELS", 315, 160);
    textSize(18);
    text("• Bereik als eerste de overkant.\n• Klik op een stip of gebruik de PIJLTJES om te lopen.\n• Klik tussen vakjes om een muur te plaatsen.", 315, 290);
    textSize(20);
    fill(100, 200, 255);
    text("Druk op SPATIE om te beginnen!", 315, 430);
    return;
  }

  // 2 het spel
  tekenBord();
  berekenZetten();
  tekenZetten();
  tekenMuren();
  blauw.teken();
  rood.teken();
  tekenTekst();
}

// bord 9x9
function tekenBord() {
  for (var r = 0; r < 9; r++) {
    for (var k = 0; k < 9; k++) {
      stroke("grey");
      if (r == 0) fill(255, 100, 100); //doelrijen tekenen
      else if (r == 8) fill(100, 150, 255);
      else noFill();
      rect(k * vak, r * vak, vak, vak);
    }
  }
}

// tekenen van de stippen voor geldige zetten
function tekenZetten() {
  noStroke();
  fill(speler.kleur);
  for (var i = 0; i < zetten.length; i++) {
    ellipse(zetten[i].kolom * vak + 35, zetten[i].rij * vak + 35, 25);
  }
}

// Tekent alle geplaatste muren en een gekleurde preview van een mogelijke muur bij de muis
function tekenMuren() {
  fill(100, 60, 30);
  for (var i = 0; i < muren.length; i++) {
    tekenMuur(muren[i]);
  }
  var muur = berekenMuur();
  if (muur != null) {
    fill(speler.kleur);
    tekenMuur(muur);
  }
}

// Tekent één horizontale (H) of verticale (V) muur
function tekenMuur(m) {
  noStroke();
  if (m.richting == "H") {
    rect(m.kolom * vak + 4, m.rij * vak - 5, vak * 2 - 8, 10);
  } else {
    rect(m.kolom * vak - 5, m.rij * vak + 4, 10, vak * 2 - 8);
  }
}

// Wie aan de buurt + resterende muren + winscherm
function tekenTekst() {
  fill(255);
  textSize(16);
  textAlign(LEFT);
  text("Beurt: " + speler.naam, 10, 20);
  text("Muren: " + speler.muren, 10, 40);
  if (winnaar) {
    textAlign(CENTER);
    textSize(35);
    text(speler.naam + " wint!", 315, 315);
    textSize(18);
    text("Klik om opnieuw te spelen", 315, 350);
  }
}

//controleert of een stap (dx, dy) vanaf (k, r) binnen het bord blijft en geen muur kruist
function magLopen(k, r, dx, dy) {
  var nieuwK = k + dx;
  var nieuwR = r + dy;
  if (nieuwK < 0 || nieuwK > 8 || nieuwR < 0 || nieuwR > 8) {
    return false;
  }
  for (var i = 0; i < muren.length; i++) {
    var m = muren[i];
    if (dy == 0 && m.richting == "V" && m.kolom == k + (dx == 1 ? 1 : 0) && (m.rij == r || m.rij == r - 1)) return false;
    if (dx == 0 && m.richting == "H" && m.rij == r + (dy == 1 ? 1 : 0) && (m.kolom == k || m.kolom == k - 1)) return false;
  }
  return true;
}

//controleert stappen en sprongen over de tegenstander
function magZetten(k, r) {
  var dx = k - speler.kolom;
  var dy = r - speler.rij;
  if (abs(dx) + abs(dy) == 1) {
    if (k == tegenstander.kolom && r == tegenstander.rij) return false;
    return magLopen(speler.kolom, speler.rij, dx, dy);
  }
  if (abs(dx) + abs(dy) == 2) {
    var middenK = (k + speler.kolom) / 2;
    var middenR = (r + speler.rij) / 2;
    if (middenK == tegenstander.kolom && middenR == tegenstander.rij) {
      return magLopen(speler.kolom, speler.rij, dx / 2, dy / 2) && magLopen(middenK, middenR, dx / 2, dy / 2);
    }
  }
  return false;
}

// berekent alle vakjes waar de speler heen mag
function berekenZetten() {
  zetten = [];
  for (var r = 0; r < 9; r++) {
    for (var k = 0; k < 9; k++) {
      if (magZetten(k, r)) zetten.push({ kolom: k, rij: r });
    }
  }
}

// controleert of twee muren elkaar overlappen of kruisen
function botsen(a, b) {
  if (a.richting == b.richting) {
    if (a.richting == "H") {
      return a.rij == b.rij && abs(a.kolom - b.kolom) <= 1;
    }
    return a.kolom == b.kolom && abs(a.rij - b.rij) <= 1;
  }
  if (a.richting == "H") {
    return b.kolom == a.kolom + 1 && b.rij == a.rij - 1;
  }
  return a.kolom == b.kolom + 1 && a.rij == b.rij - 1;
}

// Start een zoektocht om te bepalen of speler (p) zijn doelrij nog kan bereiken
function heeftRoute(p) {
  var bezocht = [];
  return zoekRoute(p.kolom, p.rij, p.doel, bezocht);
}

// Hier heeft Ai ons geholpen (dit deel berekend of de speler nog de doelrij kan bereiken)
function zoekRoute(k, r, doel, bezocht) {
  if (r == doel) return true;
  var nummer = r * 9 + k;
  if (bezocht[nummer]) return false;
  bezocht[nummer] = true;
  var dx = [0, 0, -1, 1];
  var dy = [-1, 1, 0, 0];
  for (var i = 0; i < 4; i++) {
    if (magLopen(k, r, dx[i], dy[i]) && zoekRoute(k + dx[i], r + dy[i], doel, bezocht)) {
      return true;
    }
  }
  return false;
}

// Controleert of muur (m) niet botst en beide spelers nog een vrije route houden
function geldigeMuur(m) {
  for (var i = 0; i < muren.length; i++) {
    if (botsen(m, muren[i])) return false;
  }
  muren.push(m);
  var geldig = heeftRoute(blauw) && heeftRoute(rood);
  muren.pop();
  return geldig;
}

// Bepaalt of en waar een geldige muur geplaatst kan worden  (Hier heeft Ai ons geholpen)
function berekenMuur() {
  if (speler.muren == 0 || mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return null;
  var k = round(mouseX / vak);
  var r = round(mouseY / vak);
  var muur = null;
  if (abs(mouseY - r * vak) < 15 && r >= 1 && r <= 8) {
    muur = { kolom: constrain(floor(mouseX / vak), 0, 7), rij: r, richting: "H" };
  } else if (abs(mouseX - k * vak) < 15 && k >= 1 && k <= 8) {
    muur = { kolom: k, rij: constrain(floor(mouseY / vak), 0, 7), richting: "V" };
  }
  if (muur != null && geldigeMuur(muur)) return muur;
  return null;
}

// van beurt wisselen
function wisselBeurt() {
  var tijdelijk = speler;
  speler = tegenstander;
  tegenstander = tijdelijk;
}

// het gebruik van toetsenbord dmv schakelen van schermen met Spatie/Enter en verplaatsen met pijltjestoetsen
function keyPressed() {
  if ((keyCode == 32 || keyCode == 13) && scherm < 2) {
    scherm++;
    return;
  }
  if (scherm == 2 && !winnaar) {
    var k = speler.kolom;
    var r = speler.rij;
    if (keyCode == LEFT_ARROW) k--;
    if (keyCode == RIGHT_ARROW) k++;
    if (keyCode == UP_ARROW) r--;
    if (keyCode == DOWN_ARROW) r++;
    if (magZetten(k, r)) {
      speler.kolom = k;
      speler.rij = r;
      if (speler.rij == speler.doel) winnaar = true;
      else wisselBeurt();
    }
  }
}

// het gebruik van de muis dmv het herstarten na winst, verplaatst pion op een geldige zet of plaatst een muur
function mousePressed() {
  if (scherm < 2) return;
  if (winnaar) {
    nieuwSpel();
    return;
  }
  var k = floor(mouseX / vak);
  var r = floor(mouseY / vak);
  if (magZetten(k, r)) {
    speler.kolom = k;
    speler.rij = r;
    if (speler.rij == speler.doel) {
      winnaar = true;
      return;
    }
  } else {
    var muur = berekenMuur();
    if (muur == null) return;
    muren.push(muur);
    speler.muren--;
  }
  wisselBeurt();
}