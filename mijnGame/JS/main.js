var aantalRijenRaster = 9, aantalKolommenRaster = 9, celGrootte;
var animatie = [], aantalBeeldjes = 6, frame;
var nummer = 3, xJos, yJos;
var nummer2 = 3, xJos2, yJos2;
var winnaar = "", beurt = "Blauw";

// Muren variabelen
var muren = [];
var murenBlauw = 10, murenRood = 10;
var hoverMuur = null;

function preload() {
  brug = loadImage("images/backgrounds/dame_op_brug_1800.jpg");
  for (var n = 0; n < aantalBeeldjes; n++) {
    frame = loadImage("images/sprites/Jos100px/Jos_" + n + ".png");
    animatie.push(frame);
  }
}

function setup() {
  createCanvas(630, 630);
  frameRate(30);
  celGrootte = width / aantalKolommenRaster;
  resetSpel();
}

function resetSpel() {
  winnaar = ""; beurt = "Blauw";
  nummer = 3; nummer2 = 3;
  xJos = 4 * celGrootte; yJos = 8 * celGrootte;
  xJos2 = 4 * celGrootte; yJos2 = 0 * celGrootte;
  muren = []; murenBlauw = 10; murenRood = 10;
}

function draw() {
  background(brug);
  tekenRaster();
  berekenHoverMuur();
  tekenMuren();

  var grootte = celGrootte * 0.7, marge = (celGrootte - grootte) / 2;
  push(); tint(100, 150, 255); image(animatie[nummer], xJos + marge, yJos + marge, grootte, grootte); pop();
  push(); tint(255, 100, 100); image(animatie[nummer2], xJos2 + marge, yJos2 + marge, grootte, grootte); pop();

  if (winnaar === "") {
    if (yJos < celGrootte / 2) winnaar = "Blauw";
    else if (yJos2 > (aantalRijenRaster - 1.5) * celGrootte) winnaar = "Rood";
  }

  winnaar !== "" ? tekenWinscherm() : tekenBeurt();
}

function keyPressed() {
  if (winnaar !== "") { if (keyCode === 32) resetSpel(); return; }

  var k = round((beurt === "Blauw" ? xJos : xJos2) / celGrootte);
  var r = round((beurt === "Blauw" ? yJos : yJos2) / celGrootte);
  var anderK = round((beurt === "Blauw" ? xJos2 : xJos) / celGrootte);
  var anderR = round((beurt === "Blauw" ? yJos2 : yJos) / celGrootte);

  var dk = 0, dr = 0, dir = -1;

  if (beurt === "Blauw") {
    if (keyCode === LEFT_ARROW) { dk = -1; dir = 2; }
    else if (keyCode === RIGHT_ARROW) { dk = 1; dir = 1; }
    else if (keyCode === UP_ARROW) { dr = -1; dir = 4; }
    else if (keyCode === DOWN_ARROW) { dr = 1; dir = 5; }
  } else {
    if (keyCode === 65) { dk = -1; dir = 2; }
    else if (keyCode === 68) { dk = 1; dir = 1; }
    else if (keyCode === 87) { dr = -1; dir = 4; }
    else if (keyCode === 83) { dr = 1; dir = 5; }
  }

  if (dir === -1) return;

  var nk = k + dk;
  var nr = r + dr;

  // Controleer of bestemming binnen het bord ligt en niet geblokkeerd is
  if (nk >= 0 && nk < 9 && nr >= 0 && nr < 9 && !isGeblokkeerd(k, r, nk, nr)) {
    // Staat de andere speler op dit vakje? Probeer eroverheen te springen!
    if (nk === anderK && nr === anderR) {
      var springK = nk + dk;
      var springR = nr + dr;
      if (springK >= 0 && springK < 9 && springR >= 0 && springR < 9 && !isGeblokkeerd(nk, nr, springK, springR)) {
        nk = springK;
        nr = springR;
      } else {
        return; // Kan niet springen (rand of muur achter tegenstander)
      }
    }

    if (beurt === "Blauw") {
      xJos = nk * celGrootte; yJos = nr * celGrootte; nummer = dir; beurt = "Rood";
    } else {
      xJos2 = nk * celGrootte; yJos2 = nr * celGrootte; nummer2 = dir; beurt = "Blauw";
    }
  }
}

function mousePressed() {
  if (winnaar !== "" || !hoverMuur) return;
  if (beurt === "Blauw" && murenBlauw > 0) {
    muren.push(hoverMuur); murenBlauw--; beurt = "Rood";
  } else if (beurt === "Rood" && murenRood > 0) {
    muren.push(hoverMuur); murenRood--; beurt = "Blauw";
  }
}

function berekenHoverMuur() {
  hoverMuur = null;
  if (winnaar !== "") return;
  if ((beurt === "Blauw" && murenBlauw <= 0) || (beurt === "Rood" && murenRood <= 0)) return;

  var gx = mouseX / celGrootte, gy = mouseY / celGrootte;
  var rx = gx - round(gx), ry = gy - round(gy);
  var kandidaat = null;

  if (abs(ry) < 0.25 && abs(ry) < abs(rx) && round(gy) >= 1 && round(gy) <= 8) {
    kandidaat = { k: constrain(floor(gx), 0, 7), r: round(gy), dir: "H" };
  } else if (abs(rx) < 0.25 && abs(rx) < abs(ry) && round(gx) >= 1 && round(gx) <= 8) {
    kandidaat = { k: round(gx), r: constrain(floor(gy), 0, 7), dir: "V" };
  }

  if (kandidaat && isGeldigeMuur(kandidaat)) hoverMuur = kandidaat;
}

function isGeldigeMuur(m) {
  // 1. Controleer overlap of kruising met bestaande muren
  for (var i = 0; i < muren.length; i++) {
    var b = muren[i];
    if (m.dir === b.dir) {
      if (m.dir === "H" && m.r === b.r && abs(m.k - b.k) <= 1) return false;
      if (m.dir === "V" && m.k === b.k && abs(m.r - b.r) <= 1) return false;
    } else {
      if (m.dir === "H" && m.k + 1 === b.k && m.r === b.r + 1) return false;
      if (m.dir === "V" && m.k === b.k + 1 && m.r + 1 === b.r) return false;
    }
  }

  // 2. Test tijdelijk of beide spelers nog een pad naar de overkant hebben
  muren.push(m);
  var blauwKanWinnen = heeftPad(round(xJos / celGrootte), round(yJos / celGrootte), 0);
  var roodKanWinnen = heeftPad(round(xJos2 / celGrootte), round(yJos2 / celGrootte), 8);
  muren.pop();

  return blauwKanWinnen && roodKanWinnen;
}

// Breadth-First Search (BFS) om te controleren of de doelrij bereikbaar is
function heeftPad(startK, startR, doelRij) {
  var bezocht = [];
  for (var i = 0; i < 9; i++) bezocht.push([false, false, false, false, false, false, false, false, false]);

  var wachtrij = [{ k: startK, r: startR }];
  bezocht[startR][startK] = true;
  var richtingen = [[0, -1], [0, 1], [-1, 0], [1, 0]];

  while (wachtrij.length > 0) {
    var huidige = wachtrij.shift();
    if (huidige.r === doelRij) return true; // Overkant is bereikbaar!

    for (var d = 0; d < 4; d++) {
      var nk = huidige.k + richtingen[d][0];
      var nr = huidige.r + richtingen[d][1];
      if (nk >= 0 && nk < 9 && nr >= 0 && nr < 9 && !bezocht[nr][nk] && !isGeblokkeerd(huidige.k, huidige.r, nk, nr)) {
        bezocht[nr][nk] = true;
        wachtrij.push({ k: nk, r: nr });
      }
    }
  }
  return false; // Volledig ingesloten!
}

function isGeblokkeerd(k1, r1, k2, r2) {
  for (var i = 0; i < muren.length; i++) {
    var m = muren[i];
    if (m.dir === "H") {
      if (r1 < r2 && m.r === r2 && (k1 === m.k || k1 === m.k + 1)) return true;
      if (r1 > r2 && m.r === r1 && (k1 === m.k || k1 === m.k + 1)) return true;
    } else {
      if (k1 < k2 && m.k === k2 && (r1 === m.r || r1 === m.r + 1)) return true;
      if (k1 > k2 && m.k === k1 && (r1 === m.r || r1 === m.r + 1)) return true;
    }
  }
  return false;
}

function tekenMuren() {
  push();
  noStroke();
  for (var i = 0; i < muren.length; i++) {
    fill(45, 30, 20);
    tekenEnkeleMuur(muren[i]);
  }
  if (hoverMuur) {
    fill(beurt === "Blauw" ? color(100, 150, 255, 180) : color(255, 100, 100, 180));
    tekenEnkeleMuur(hoverMuur);
  }
  pop();
}

function tekenEnkeleMuur(m) {
  var dikte = 10;
  if (m.dir === "H") {
    rect(m.k * celGrootte + 4, m.r * celGrootte - dikte / 2, celGrootte * 2 - 8, dikte, 4);
  } else {
    rect(m.k * celGrootte - dikte / 2, m.r * celGrootte + 4, dikte, celGrootte * 2 - 8, 4);
  }
}

function tekenBeurt() {
  push();
  fill(0, 180); noStroke(); rect(width / 2 - 190, 10, 380, 32, 6);
  fill(beurt === "Blauw" ? color(100, 150, 255) : color(255, 100, 100));
  textAlign(CENTER, CENTER); textSize(15);
  text("Beurt: " + beurt + "  |  Muren — Blauw: " + murenBlauw + " | Rood: " + murenRood, width / 2, 26);
  pop();
}

function tekenRaster() {
  push(); stroke('grey');
  for (var r = 0; r < aantalRijenRaster; r++) {
    for (var k = 0; k < aantalKolommenRaster; k++) {
      if (r === 0) fill(255, 100, 100, 100);
      else if (r === 8) fill(100, 150, 255, 100);
      else noFill();
      rect(k * celGrootte, r * celGrootte, celGrootte, celGrootte);
    }
  }
  pop();
}

function tekenWinscherm() {
  push(); fill(0, 190); rect(0, 0, width, height);
  fill(winnaar === "Blauw" ? color(100, 150, 255) : color(255, 100, 100));
  textAlign(CENTER, CENTER); textSize(36); text("Speler " + winnaar + " wint!", width / 2, height / 2 - 15);
  fill(255); textSize(18); text("Druk op SPATIE om opnieuw te spelen", width / 2, height / 2 + 25);
  pop();
}
