let gameState = "START";
let capacityLevel=0;
let fireflies=[];
let jarCount=0;
let jarCapacity = 15;
let jarWidth=25;
let goldenChance=0.05;
let score=0;
let gameOver=false;
let levelUpTimer=0;
let highScore=0;
let popSound;
let isPaused=false;
let upgradesAvailable=[];
let lastMouseX=200;
let stickyTimer=0;
let baseJarWidth=25;
let pointsNeeded=200;
let levelRequirementScale=1.5;
let levelProgress=0;
let jarHealth=100;
let maxHealth=100;
let enemies=[];

function setup() {
  createCanvas(400, 500);
}

function draw() {
  // ==========================================
  // POLISHED NATURE BACKGROUND (LOW GROUND LAYER)
  // ==========================================
  function drawAtmosphericBackground() {
    // 1. Vibrant Sunset Sky Gradient
    noStroke();
    for (let y = 0; y < height; y++) {
      let inter = map(y, 0, height, 0, 1);
      let c;
      if (inter < 0.5) {
        c = lerpColor(color(12, 28, 58), color(32, 50, 90), inter * 2);
      } else {
        c = lerpColor(color(32, 50, 90), color(235, 100, 45), (inter - 0.5) * 2);
      }
      stroke(c);
      line(0, y, width, y);
    }
    
    // 2. Polished Distant Ridge (Lowered to match the new perspective)
    noStroke();
    fill(40, 55, 95, 200); 
    beginShape();
    vertex(0, height);
    for (let x = 0; x <= width; x += 10) {
      let yPeak = height - 120 + noise(x * 0.008) * 50; // Lowered peak line
      vertex(x, yPeak);
    }
    vertex(width, height);
    endShape(CLOSE);

    // 3. Polished Midground Treeline
    fill(28, 44, 70);
    beginShape();
    vertex(0, height);
    for (let x = 0; x <= width; x += 8) {
      let yPeak = height - 80 + noise(x * 0.015, 100) * 35; // Lowered treeline
      if (x % 16 === 0) yPeak -= 4;
      vertex(x, yPeak);
    }
    vertex(width, height);
    endShape(CLOSE);
    
    // 4. Foreground Tree Branches & Leaf Frame
    fill(14, 24, 38); 
    beginShape();
    vertex(0, 0);
    bezierVertex(90, 15, 130, 55, 95, 140);
    bezierVertex(60, 180, 65, 250, 0, 280);
    vertex(0, 0);
    endShape(CLOSE);
    
    beginShape();
    vertex(width, 0);
    bezierVertex(width - 90, 25, width - 120, 75, width - 85, 160);
    bezierVertex(width - 45, 200, width - 55, 270, width, 310);
    vertex(width, 0);
    endShape(CLOSE);

    ellipse(35, 45, 60, 40);
    ellipse(75, 75, 50, 35);
    ellipse(100, 50, 45, 30);
    ellipse(20, 130, 50, 35);
    ellipse(width - 35, 55, 65, 40);
    ellipse(width - 80, 95, 50, 35);
    ellipse(width - 105, 65, 40, 30);
    
    // ==========================================
    // 5. POLISHED SLEEK GROUND FLOOR (Only 15px high)
    // ==========================================
    fill(16, 26, 40);
    rect(0, height - 15, width, 15); // Dropped down significantly
    
    // Smooth moss highlight line
    stroke(65, 115, 80);
    strokeWeight(3);
    line(0, height - 15, width, height - 15); 
    
    // Soft organic grass blades
    noStroke();
    fill(45, 85, 65);
    for (let x = 10; x < width; x += 25) {
      let hMod = (x % 3 === 0) ? 10 : 6;
      triangle(x, height - 15, x - 3, height - 15 - hMod, x - 6, height - 15);
      triangle(x + 4, height - 15, x + 7, height - 15 - (hMod + 2), x + 10, height - 15);
    }
  }

  // ==========================================
  // RUNTIME STATE MACHINE
  // ==========================================
  drawAtmosphericBackground(); 
  
  if (gameState === "START") {
    drawStartScreen();
  } 
  else if (gameState === "PLAY") {
    runGameLogic();
    if (isPaused) {
      drawUpgradeMenu();
    }
  }
  else if (gameState === "GAME_OVER") {
    showGameOver();
  }
}

function showGameOver(){
  background(40, 10, 0);
  fill(255);
  textAlign(CENTER);
  textSize(32);
  text("THE JAR SHATTERED", width/2, height/2 - 80);
  //1 shard per 100 points
  let earned = floor(score/100);
  textSize(20);
  text("Score: "+ score, width/2, height/2-30);
  //high score
  if(score>highScore){
     highScore=score;
    fill(255,200,0);
    text("NEW HIGH SCORE!",width/2,height/2+10);
  }else{
    fill(200);
    text("High Score: "+highScore,width/2,height/2+10);
  }
  drawButton(width/2, height/2+80, "PLAY AGAIN",color(100,255,100));
  //textSize(16);
  //text("Click to try again", width/2, height/2 + 40);
}

function drawJar(x,y){
  stroke(200,200,255);
  strokeWeight(3);
  noFill();
  //jar shape
  rect(x-jarWidth,y,jarWidth*2,60,5);
  //filling jar
  noStroke();
  fill(255,255,150,150);
  let cappedCount=constrain(jarCount,0,jarCapacity);
  let fillHeight = map(cappedCount, 0, jarCapacity, 0, 50);
  rect(x-(jarWidth-5),y+55-fillHeight,(jarWidth*2)-10,fillHeight);
}

class Firefly{
  constructor(){
    this.x = random(20, width-20);
    this.y=-10;
    this.offset=random(1000);
    this.isGolden=random(1)<goldenChance; //5% chance to be golden
    //calculate pased levels
    //every 500 points +1 level
    let level = floor(score/200);
    //base speed +1 per level
    let currentBaseSpeed=random(2,4)+level;
    //max speed =12
    this.speed= this.isGolden ? currentBaseSpeed + 2 : min(currentBaseSpeed,12);
    //golden fireflies are faster and dont count toward the speed cap
  }
  update(){
    this.y += this.speed;
    this.x += sin((frameCount+this.offset)*0.1); //wiggle movement
  }
  display(){
    noStroke();
    //making them blighter as they gets faster
    if (this.isGolden) {
      fill(255, 215, 0, 100); // Gold glow
      ellipse(this.x, this.y, 25,25);
      fill(255,255,255); // white core
      ellipse(this.x, this.y, 10,10);
    } else {
      fill(255, 255, 100, 50); // Normal glow
      ellipse(this.x,this.y,18,18);
      fill(this.speed>8 ? color(255,255,200):color(255,255,100));
      ellipse(this.x,this.y,8,8);
    }
  }
}

function mousePressed() {
  //start
  if (gameState === "START") {
    gameState = "PLAY";
  } 
  
  //game over
  else if (gameState === "GAME_OVER") {
    resetGame();
    gameState = "PLAY";
  } 
  
  //upgrades
  else if (gameState === "SHOP") {
    // Logic for permanent upgrades using shards would go here
    // For now, let's just add a way to get back
    gameState = "START"; 
  } 
  
  //play
  else if (gameState === "PLAY") {
    
    if (isPaused) { 
      // Handle Upgrade/Boon Clicks
      if (mouseY > 180 && mouseY < 220) {
        jarCapacity += 5;
        isPaused = false;
      } else if (mouseY > 260 && mouseY < 300) {
        stickyTimer=1200;
        isPaused = false;
      } else if (mouseY > 340 && mouseY < 380) {
        goldenChance += 0.05;
        isPaused = false;
      }
    } 
    else {
      // Normal Banking Logic
      let multiplier = getMultiplier();
      let pointsGained = jarCount * multiplier;
      if (jarCount > 0) {
    bankSound.play(); 
  }
      score += pointsGained;
      levelProgress+=pointsGained;
      jarCount = 0;

      
      // Trigger Upgrade Pause
      if (levelProgress>=pointsNeeded) {
        isPaused = true;
        lastMouseX=mouseX;
        levelUpTimer=120;
        
        levelProgress -=pointsNeeded;
        pointsNeeded=floor(pointsNeeded*levelRequirementScale);
      }
      background(100, 255, 100, 100);
    }
    
  }
}

function drawUpgradeMenu(){
  fill(0,0,0,200);
  rect(0,0,width,height);
  textAlign(CENTER);
  fill(255);
  textSize(28);
  text("LEVEL UP! PICK A BOON", width/2,100);
  
  drawButton(width / 2, 200, "REINFORCE (Jar +5)", color(100, 100, 255));
  drawButton(width / 2, 280, "STICKY (Wider Jar)", color(100, 255, 100));
  drawButton(width / 2, 360, "LUCK (Golden %)", color(255, 215, 0));
}

function preload(){
  catchSound=loadSound('catch.wav');
  damageSound=loadSound('damage.wav');
  bankSound=loadSound('bank.wav');
}

function drawButton(x, y, label, col) {
  push();
  rectMode(CENTER);
  stroke(255);
  strokeWeight(2);
  fill(col);
  rect(x, y, 250, 40, 10);
  
  textAlign(CENTER, CENTER);
  noStroke();
  fill(0);
  textSize(16);
  text(label, x, y);
  pop();
}

function runGameLogic() {
  function handleTimers() {
    if(!isPaused && stickyTimer>0){
      stickyTimer--;
      jarWidth=baseJarWidth+20;
    }else{
      jarWidth=baseJarWidth;
    }
  }

  function drawHUD() {
    // HUD & UI (Score, Jar, Level, Multiplier)
    fill(255);
    textAlign(LEFT);
    textSize(14);
    text("Score: "+score, 20, 30);
    
    fill(100,255,255);
    textSize(16);
    text("Next Upgrade: " + levelProgress + " / " + pointsNeeded,20,55);
    
    fill(255);
    textSize(14);
    text("Jar: " + jarCount + "/" + jarCapacity, 20, 80);
    
    // Active Multiplier Display
    let activeMult = getMultiplier();
    fill(255, 200, 0);
    text("Value: " + activeMult + " pts/fly", 20, 130);

    let currentLevel = floor(score / 200) + 1;
    fill(100, 255, 100);
    text("Level: " + currentLevel, 20, 105);
    
    // visual timer bar
    if(stickyTimer>0){
      push();
      fill(100,255,100,150);
      noStroke();
      let barDisplayWidth=map(stickyTimer,0,1200,0,jarWidth*2);
      rect(mouseX-jarWidth,height-85,barDisplayWidth,5);
      pop();
    }
    
    // jar
    drawJar(isPaused ? lastMouseX : mouseX, height - 70);
  }

  function spawnEntities() {
    // firefly Spawning (Every 45 frames)
    if(!isPaused){
      if (frameCount % 45 == 0) {
        fireflies.push(new Firefly());
      }
    }
    // beetle spawning
    if(!isPaused&&frameCount%120==0){
      enemies.push(new Beetle());
    }
  }

  function processFireflies() {
    for (let i = fireflies.length - 1; i >= 0; i--) {
      if(!isPaused){
        fireflies[i].update();
        if (fireflies[i].y > height - 75 && abs(fireflies[i].x - mouseX) < jarWidth) {
          if (fireflies[i].isGolden) {
            score += 100;
            if (catchSound) catchSound.play();
          } else {
            jarCount = min(jarCount + 1, jarCapacity + 1);
            if (catchSound) catchSound.play();
          }
          if (jarCount > jarCapacity) {
            jarHealth -= 10;
            if (damageSound) damageSound.play();
            if(jarHealth <= 0) gameState = "GAME_OVER";
          }
          fireflies.splice(i, 1);
          continue;
        } 
        else if (fireflies[i].y > height) {
          fireflies.splice(i, 1);
          continue;
        }
      }
      fireflies[i].display();
    }
  }

  function processBeetles() {
    for(let i = enemies.length - 1; i >= 0; i--){
      if(!isPaused){
        enemies[i].update();
        if (enemies[i].y > height - 75 && abs(enemies[i].x - mouseX) < jarWidth) {
          jarHealth -= 20;
          if (damageSound) damageSound.play();
          enemies.splice(i, 1);
          push();
          fill(255, 0, 0, 100);
          rect(0, 0, width, height);
          pop();
        
          if (jarHealth <= 0) gameState = "GAME_OVER";
          continue;
        } 
        else if (enemies[i].y > height) {
          enemies.splice(i, 1);
          continue;
        }
      }
      enemies[i].display();
    }
    drawHealthBar();
  }

  function handleFeedback() {
    // warnings and feedback 
    if (!isPaused) {
      if (jarCount > jarCapacity) {
        jarHealth -= 0.4; 
        if (jarHealth <= 0) gameState = "GAME_OVER";
        if (frameCount % 10 < 5) {
          push();
          fill(255, 0, 0);
          textSize(22);
          textAlign(CENTER);
          text("PRESSURE OVERFLOW! BANK NOW!", width / 2, height / 2 - 50);
          pop();
        }
      } 
      else if (jarCount > 10) {
        let blinkSpeed = map(jarCount, 11, jarCapacity, 40, 10);
        if (frameCount % floor(blinkSpeed) < blinkSpeed / 2) {
          push();
          fill(255, 120, 120);
          textSize(20);
          textAlign(CENTER);
          text("WARNING: JAR GETTING FULL!", width / 2, height / 2 - 50);
          pop();
        }
      }
      if (levelUpTimer > 0) {
        levelUpTimer--;
      }
    }
    
    // level up message
    if (levelUpTimer > 0) {
      push();
      textAlign(CENTER);
      fill(255);
      textSize(24);
      text("SPEED INCREASED!", width / 2, 200);
      pop();
    }
  }
  handleTimers();
  drawHUD();
  spawnEntities();
  processFireflies();
  processBeetles();
  handleFeedback();
}

function drawStartScreen() {
  textAlign(CENTER);
  fill(255);
  textSize(32);
  text("FIREFLY COLLECTOR", width/2, height/2 - 20);
  textSize(16);
  text("Click anywhere to Begin", width/2, height/2 + 20);
}

function resetGame() {
  jarCount = 0;
  score = 0;
  fireflies = [];
  // Reset boons for a fresh run
  jarCapacity = 15;
  jarWidth = 25;
  goldenChance = 0.05;
  stickyTimer=0;
  pointsNeeded=500;
  jarHealth=100;
  enemies=[];
}

function getMultiplier(){
  if(jarCount>10)return 25;
  if(jarCount>5)return 15;
  return 10;
}

class Beetle{
  constructor(){
    this.x=random(20,width-20);
    this.y=-10;
    this.speed=random(3,5)+(score/1000);
    this.size=20;
  }
  update(){
    this.y+=this.speed;
    this.x+=cos(frameCount*0.02)*2;
  }
  display(){
    push();
    fill(255,50,50);
    stroke(100,0,0);
    strokeWeight(2);
    ellipse(this.x,this.y,this.size,this.size+5);
    line(this.x-10,this.y,this.x+10,this.y);
    pop();
  }
}

function drawHealthBar() {
  push();
  let barWidth = 100;
  let barHeight = 15;
  // Positioned in the top right with a 20px padding from edges
  let x = width - barWidth - 20; 
  let y = 20; 

  // 1. Draw Background (Dark gray empty slot)
  stroke(255, 50); // Subtle white border
  strokeWeight(1);
  fill(40, 40, 50);
  rect(x, y, barWidth, barHeight, 3);

  // 2. Draw Health Fill (Green to Red transition)
  noStroke();
  let healthPercent = jarHealth / maxHealth;
  // Turns redder as health drops
  fill(map(healthPercent, 0, 1, 255, 50), map(healthPercent, 0, 1, 50, 255), 50);
  
  let currentWidth = map(jarHealth, 0, maxHealth, 0, barWidth);
  rect(x, y, currentWidth, barHeight, 3);
  
  // 3. Text Label (Aligned to the left of the bar)
  fill(255);
  textAlign(RIGHT, CENTER);
  textSize(12);
  text("HP: ", x - 5, y + barHeight / 2);
  pop();
}