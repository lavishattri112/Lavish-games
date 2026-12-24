
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c9f2);
scene.fog = new THREE.Fog(0x87c9f2, 38, 100);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 8.5, 17);
camera.lookAt(0, 1, -3);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
game.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff, 0x31552b, 2.0));

const sun = new THREE.DirectionalLight(0xfff1d1, 3.0);
sun.position.set(-12, 22, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -25;
sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25;
sun.shadow.camera.bottom = -25;
scene.add(sun);

const mat = (color, roughness = 0.85) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x27843c);
const darkGrass = mat(0x1d7133);
const pitchMat = mat(0xc6a477);
const whiteMat = mat(0xffffff);
const woodMat = mat(0xd5a34f);
const redMat = mat(0xd71920);
const blueMat = mat(0x1458c8);
const skinMat = mat(0xb8794c);
const blackMat = mat(0x18202b);

function box(w,h,d, material,x,y,z) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d), material
  );
  m.position.set(x,y,z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

function sphere(r, material,x,y,z) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r,24,18), material
  );
  m.position.set(x,y,z);
  m.castShadow = true;
  scene.add(m);
  return m;
}

function cylinder(rt,rb,h,material,x,y,z,sides=16) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rt,rb,h,sides), material
  );
  m.position.set(x,y,z);
  m.castShadow = true;
  scene.add(m);
  return m;
}

// STADIUM

const field = new THREE.Mesh(
  new THREE.CircleGeometry(34,96),
  grassMat
);
field.rotation.x = -Math.PI/2;
field.position.y = -0.12;
field.receiveShadow = true;
scene.add(field);

for (let i=0;i<12;i++) {
  const arc = new THREE.Mesh(
    new THREE.RingGeometry(27.5+i*0.48,27.95+i*0.48,96),
    i%2 ? grassMat : darkGrass
  );
  arc.rotation.x = -Math.PI/2;
  arc.position.y = -0.105;
  scene.add(arc);
}

const boundary = new THREE.Mesh(
  new THREE.TorusGeometry(29,0.12,8,120),
  whiteMat
);
boundary.rotation.x = Math.PI/2;
boundary.position.y = 0.02;
scene.add(boundary);

// PITCH

box(4.2,0.12,19,pitchMat,0,0,-3);

for (const z of [5.2,-11.2]) {
  box(4.2,0.035,0.13,whiteMat,0,0.085,z);

  for (let x=-0.22;x<=0.22;x+=0.22) {
    cylinder(0.055,0.055,1.05,woodMat,x,0.62,z);
  }

  box(0.65,0.07,0.09,woodMat,0,1.18,z);
}

// STANDS

for (let row=0;row<5;row++) {
  const radius = 31 + row*1.1;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius,0.48,8,120),
    mat(row%2 ? 0x35445b : 0x526178)
  );

  ring.rotation.x = Math.PI/2;
  ring.position.y = 1.0+row*0.55;
  scene.add(ring);
}

for (let i=0;i<45;i++) {
  const a = i/45*Math.PI*2;
  const x = Math.cos(a)*33;
  const z = Math.sin(a)*33;

  for(let j=0;j<3;j++) {
    const fan = sphere(
      0.19,
      mat([0xffcc55,0xe9edf5,0x287bd1,0xd94a45][i%4]),
      x,1.5+j*0.48,z
    );
    fan.scale.set(1,1.4,0.8);
  }
}

// FLOODLIGHTS

for (const x of [-19,19]) {
  for (const z of [-18,18]) {
    box(0.28,12,0.28,blackMat,x,6,z);
    box(2.2,0.3,0.45,whiteMat,x,12,z);

    const lamp = new THREE.PointLight(0xffffff,35,22);
    lamp.position.set(x,11.8,z);
    scene.add(lamp);
  }
}

// PLAYERS

function makePlayer(x,z,shirt,facing=1) {
  const group = new THREE.Group();
  scene.add(group);
  group.position.set(x,0,z);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42,0.85,5,10),
    mat(shirt)
  );
  torso.position.y=1.45;
  torso.castShadow=true;
  group.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.29,20,16),
    skinMat
  );
  head.position.y=2.35;
  head.castShadow=true;
  group.add(head);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.32,20,12,0,Math.PI*2,0,Math.PI/2
    ),
    blueMat
  );
  helmet.position.y=2.48;
  group.add(helmet);

  for (const side of [-1,1]) {
    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13,0.72,4,8),
      whiteMat
    );
    leg.position.set(side*0.19,0.48,0);
    group.add(leg);

    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12,0.65,4,8),
      skinMat
    );
    arm.position.set(side*0.48,1.55,0.05);
    arm.rotation.z=side*0.22;
    group.add(arm);
  }

  group.rotation.y = facing===1 ? 0 : Math.PI;
  return group;
}

const batsman=makePlayer(0,3.4,0x163caa,1);
const bowler=makePlayer(0,-9.8,0xd52b36,-1);

makePlayer(-8,-5,0xd52b36);
makePlayer(8,-5,0xd52b36);
makePlayer(-13,2,0xd52b36);
makePlayer(13,2,0xd52b36);
makePlayer(-18,-10,0xd52b36);
makePlayer(18,-10,0xd52b36);

// BAT

const batGroup = new THREE.Group();
batGroup.position.set(0.62,1.25,3.0);
scene.add(batGroup);

const bat = new THREE.Mesh(
  new THREE.BoxGeometry(0.22,1.25,0.12),
  woodMat
);
bat.position.y=0.48;
bat.rotation.z=-0.18;
bat.castShadow=true;
batGroup.add(bat);

const grip = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07,0.07,0.28,12),
  blackMat
);
grip.position.y=1.18;
batGroup.add(grip);

// BALL

const ball = sphere(0.19,redMat,0,0.5,-9.5);

const seam = new THREE.Mesh(
  new THREE.TorusGeometry(0.12,0.012,6,24),
  whiteMat
);
seam.position.copy(ball.position);
scene.add(seam);

// GAME VARIABLES

let runs=0;
let wickets=0;
let balls=0;
let bowling=false;
let ballHit=false;
let active=false;

let ballVelocity=new THREE.Vector3();
let hitTimer=0;
let messageTimer=0;

const $ = id => document.getElementById(id);

function updateScore() {
  $('runs').textContent=runs;
  $('wickets').textContent=wickets;
  $('overs').textContent=
    Math.floor(balls/6)+'.'+(balls%6);
}

function say(text,hint='') {
  $('message').textContent=text;
  $('hint').textContent=hint;
  messageTimer=1.7;
}

function resetBall() {
  ball.position.set(0,0.5,-9.5);
  seam.position.copy(ball.position);
  ballVelocity.set(0,0,0);
  bowling=false;
  ballHit=false;
  active=false;
  batGroup.rotation.x=0;
  batGroup.rotation.z=0;
}

// BOWLING

function bowl() {
  if (bowling || wickets>=10 || balls>=30) return;

  resetBall();
  bowling=true;
  active=true;

  ballVelocity.set(
    (Math.random()-0.5)*0.09,
    0.025,
    0.24+Math.random()*0.055
  );

  say(
    'BOWLER RUNNING IN!',
    'Tap HIT when the ball reaches the batter'
  );
}

// BATTING

function hit() {
  if (!bowling || ballHit) return;

  const distance=Math.abs(ball.position.z-3.0);

  if (distance<3.0) {
    ballHit=true;
    hitTimer=0;

    const timing=Math.max(0,1-distance/3);
    const power=0.23+timing*0.24;

    ballVelocity.set(
      (Math.random()-0.5)*0.22,
      power,
      0.22+power*0.9
    );

    batGroup.rotation.x=-1.0;
    batGroup.rotation.z=-0.9;

    say(
      timing>0.72?'PERFECT SHOT!':'NICE SHOT!',
      'Watch the ball!'
    );

  } else {
    say(
      'TOO EARLY OR LATE!',
      'Try timing your shot near the batter'
    );
  }
}

// SCORE AND DELIVERY

function finishDelivery() {
  balls++;

  if (!ballHit) {
    wickets++;
    say(
      'BOWLED! WICKET!',
      'Tap BOWL for the next delivery'
    );

  } else {
    const distance=Math.hypot(
      ball.position.x,
      ball.position.z+1
    );

    let score =
      distance>23 ? 6 :
      distance>14 ? 4 :
      distance>8 ? 2 : 1;

    if (ball.position.y<0.35 && distance<9) {
      score=1;
    }

    runs+=score;

    say(
      score===6?'SIX! AMAZING!':
      score===4?'FOUR! BOUNDARY!':
      score+' RUN'+(score>1?'S':''),
      'Tap BOWL for the next delivery'
    );
  }

  updateScore();
  resetBall();

  if(wickets>=10 || balls>=30) {
    say(
      'INNINGS COMPLETE',
      `Final score: ${runs}/${wickets}`
    );
  }
}

// CONTROLS

$('bowl').addEventListener('click',bowl);

$('hit').addEventListener('pointerdown',e=>{
  e.preventDefault();
  hit();
});

addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code==='ArrowUp') {
    e.preventDefault();
    hit();
  }

  if(e.code==='Enter') {
    bowl();
  }
});

// RESIZE

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(
    Math.min(devicePixelRatio,1.8)
  );
});

// ANIMATION

const clock=new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),0.04);

  if(messageTimer>0) {
    messageTimer-=dt;
  }

  if(bowling) {
    ball.position.addScaledVector(ballVelocity,dt*60);

    ballVelocity.y-=0.004*dt*60;

    if(ballHit) {
      ballVelocity.z*=0.998;
      ball.rotation.x+=dt*12;
      ball.rotation.z+=dt*8;
    }

    if(ball.position.y<0.2 && !ballHit) {
      ball.position.y=0.2;
      ballVelocity.y=Math.abs(ballVelocity.y)*0.45;
    }

    if(
      ball.position.z>4.2 ||
      ball.position.y<-1 ||
      Math.abs(ball.position.x)>35 ||
      ball.position.z>28
    ) {
      finishDelivery();
    }
  }

  seam.position.copy(ball.position);
  seam.quaternion.copy(ball.quaternion);

  if(!bowling) {
    ball.rotation.x+=dt*0.5;
  }

  renderer.render(scene,camera);
}

updateScore();
animate();
