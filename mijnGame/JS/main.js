var aantalRijenRaster = 9;
var aantalKolommenRaster = 9;
var celGrootte;

var animatie = [];
var aantalBeeldjes = 6;
var frame;

// Beurtsysteem: 1 = Blauw (Pijltjes), 2 = Rood (WASD)
var aanDeBeurt = 1;

// Variabelen voor Jos 1 (Pijltjestoetsen - Blauw)
var nummer = 3;
var xJos;
var yJos;

// Variabelen voor Jos 2 (WASD-toetsen - Rood)
var nummer2 = 3;
var xJos2;
var yJos2;

function preload() {
  brug = loadImage("../images/backgrounds/dame_op_brug_1800.jpg");
  for (var n = 0; n < aantalBeeldjes; n++) {
    frame = loadImage("../images/sprites/Jos100px/Jos_" + n + ".png");
    animatie.push(frame);
  }
}

function setup() {
  canvas = createCanvas(630, 630);
  frameRate(10);
  celGrootte = width / aantalKolommenRaster;

  // Startposities netjes uitgelijnd op het 9x9 raster
  xJos = 6 * celGrootte;
  yJos = 4 * celGrootte;

  xJos2 = 2 * celGrootte;
  yJos2 = 4 * celGrootte;
}

function draw() {
  background(brug);
  tekenRaster();

  // Teken een oplichtend vakje onder de speler die aan de beurt is
  push();
  strokeWeight(4);
  if (aanDeBeurt === 1) {
    stroke(80, 140, 255);
    fill(80, 140, 255, 80); // Transparant blauw
    rect(xJos, yJos, celGrootte, celGrootte);
  } else {
    stroke(255, 80, 80);
    fill(255, 80, 80, 80); // Transparant rood
    rect(xJos2, yJos2, celGrootte, celGrootte);
  }
  pop();

  // Bereken het kleinere formaat (70% van het vakje) en de marge om te centreren
  var poppetjeGrootte = celGrootte * 0.7;
  var marge = (celGrootte - poppetjeGrootte) / 2;

  // Teken Jos 1 (Blauw)
  push();
  tint(100, 150, 255);
  image(animatie[nummer], xJos + marge, yJos + marge, poppetjeGrootte, poppetjeGrootte);
  pop();

  // Teken Jos 2 (Rood)
  push();
  tint(255, 100, 100);
  image(animatie[nummer2], xJos2 + marge, yJos2 + marge, poppetjeGrootte, poppetjeGrootte);
  pop();

  // Teken de statusbalk bovenaan het scherm
  tekenBeurtBalk();
}

function tekenBeurtBalk() {
  push();
  noStroke();
  fill(0, 0, 0, 170); // Donkere achtergrond voor goede leesbaarheid
  rect(0, 0, width, 40);

  textAlign(CENTER, CENTER);
  textSize(18);
  textStyle(BOLD);

  if (aanDeBeurt === 1) {
    fill(120, 180, 255);
    text("Beurt: BLAUW (Gebruik de pijltjestoetsen)", width / 2, 20);
  } else {
    fill(255, 120, 120);
    text("Beurt: ROOD (Gebruik W, A, S, D)", width / 2, 20);
  }
  pop();
}

// Besturing per toetsaanslag (alleen als je aan de beurt bent)
function keyPressed() {
  // Alleen Jos 1 mag bewegen als aanDeBeurt 1 is
  if (aanDeBeurt === 1) {
    if (keyCode === LEFT_ARROW && xJos > 0) {
      xJos -= celGrootte;
      nummer = 2;
      aanDeBeurt = 2; // Geef beurt aan Rood
    } else if (keyCode === RIGHT_ARROW && xJos < width - celGrootte) {
      xJos += celGrootte;
      nummer = 1;
      aanDeBeurt = 2;
    } else if (keyCode === UP_ARROW && yJos > 0) {
      yJos -= celGrootte;
      nummer = 4;
      aanDeBeurt = 2;
    } else if (keyCode === DOWN_ARROW && yJos < height - celGrootte) {
      yJos += celGrootte;
      nummer = 5;
      aanDeBeurt = 2;
    }
  } 
  // Alleen Jos 2 mag bewegen als aanDeBeurt 2 is
  else if (aanDeBeurt === 2) {
    if (keyCode === 65 && xJos2 > 0) { // A (Links)
      xJos2 -= celGrootte;
      nummer2 = 2;
      aanDeBeurt = 1; // Geef beurt aan Blauw
    } else if (keyCode === 68 && xJos2 < width - celGrootte) { // D (Rechts)
      xJos2 += celGrootte;
      nummer2 = 1;
      aanDeBeurt = 1;
    } else if (keyCode === 87 && yJos2 > 0) { // W (Omhoog)
      yJos2 -= celGrootte;
      nummer2 = 4;
      aanDeBeurt = 1;
    } else if (keyCode === 83 && yJos2 < height - celGrootte) { // S (Omlaag)
      yJos2 += celGrootte;
      nummer2 = 5;
      aanDeBeurt = 1;
    }
  }
}

function tekenRaster() {
  push();
  noFill();
  stroke('grey');
  for (var rij = 0; rij < aantalRijenRaster; rij++) {
    for (var kolom = 0; kolom < aantalKolommenRaster; kolom++) {
      rect(kolom * celGrootte, rij * celGrootte, celGrootte, celGrootte);
    }
  }
  pop();
}
