import * as THREE from "https://esm.sh/three@0.148.0";
import { makeNoise4D } from "https://esm.sh/open-simplex-noise@2.5.0";

//VARIABLES
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};
const white = 0xffffff;
const black = 0x000000;
const yellow = 0xffc800;
const red = 0xff0000;
const purple = 0xa200ff;
const green = 0x03fc2c;
const blue = 0x031cfc;
const cyan = 0x03d3fc;
const pink = 0xff7dcd;
const lightYellow = 0xffe97d;

//SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(black);
scene.fog = new THREE.Fog(black, 4, 6);

//LIGHT SCENE1
let lightTopColor = new THREE.Color(yellow);
let lightBackColor = new THREE.Color(red);
let rectLightColor = new THREE.Color(purple);

const lightTop = new THREE.PointLight(lightTopColor, 10);
lightTop.position.set(5, 5, 2);
lightTop.castShadow = true;
lightTop.shadow.mapSize.width = lightTop.shadow.mapSize.height = 10000;
lightTop.penumbra = 0.5;

const lightBack = new THREE.SpotLight(lightBackColor, 2);
lightBack.position.set(0, -3, -1);

const rectLight = new THREE.RectAreaLight(rectLightColor, 20, 2, 2);
rectLight.position.set(1, 1, 1);
rectLight.lookAt(0, 0, 0);

scene.add(lightTop, lightBack, rectLight);

//LIGHT SCENE2
const targetScene2 = new THREE.Object3D();
targetScene2.position.set(0, -10, 0);
scene.add(targetScene2);

const lightRight = new THREE.SpotLight(pink, 1);
lightRight.position.set(8, 0, 0);
lightRight.target = targetScene2;

const lightLeft = new THREE.SpotLight(pink, 1);
lightLeft.position.set(-8, 0, 0);
lightLeft.target = targetScene2;

const lightMidSpot = new THREE.SpotLight(lightYellow, 2);
lightMidSpot.position.set(0, -5, 20);
lightMidSpot.target = targetScene2;

const lightMidPoint = new THREE.PointLight(lightYellow, 0.05);
lightMidPoint.position.set(0, 0, -23);

scene.add(lightRight, lightLeft, lightMidSpot, lightMidPoint);

//CAMERA
let updateCamPos = new THREE.Vector3(-0.3, 0, 5);
const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 1, 500);
camera.position.set(-0.3, 0, 5);
scene.add(camera);

//RENDERER
const canvas = document.querySelector(".webgl");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearAlpha(0);

//SPACE RANDOMIZER
function spaceRandom(num = 1) {
  var setNumber = -Math.random() * num + Math.random() * num;
  return setNumber;
}

//CUBES
const cubesGroup = new THREE.Object3D();
scene.add(cubesGroup);
function generateCube() {
  const geometry = new THREE.IcosahedronGeometry(1);
  const material = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.4,
    metalness: 0.5,
  });
  const cube = new THREE.Mesh(geometry, material);
  cube.speedRotation = Math.random() * 0.1;
  cube.positionX = spaceRandom();
  cube.positionY = spaceRandom();
  cube.positionZ = spaceRandom();
  const newScaleValue = spaceRandom(0.3);
  cube.scale.set(newScaleValue, newScaleValue, newScaleValue);
  cube.rotation.x = spaceRandom((180 * Math.PI) / 180);
  cube.rotation.y = spaceRandom((180 * Math.PI) / 180);
  cube.rotation.z = spaceRandom((180 * Math.PI) / 180);
  cube.position.set(cube.positionX, cube.positionY, cube.positionZ);
  cubesGroup.add(cube);
}

//PARTICLES
const particlesGroup = new THREE.Object3D();
scene.add(particlesGroup);
function generateParticle() {
  const geometry = new THREE.CircleGeometry(0.1, 5);
  const material = new THREE.MeshPhysicalMaterial({
    color: white,
    side: THREE.DoubleSide,
  });
  const particle = new THREE.Mesh(geometry, material);
  particle.position.set(spaceRandom(2), spaceRandom(2), spaceRandom(2));
  particle.rotation.set(spaceRandom(), spaceRandom(), spaceRandom());
  const scale = 0.001 + Math.abs(spaceRandom(0.03));
  particle.scale.set(scale, scale, scale);
  particle.speedValue = spaceRandom(1);
  particlesGroup.add(particle);
}

//EARTH GLOBE
let wave = new THREE.Vector3();
let noise = makeNoise4D(Date.now());
let clock = new THREE.Clock();

const earthGroup = new THREE.Object3D();
earthGroup.position.set(0, 0, -10);
earthGroup.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
scene.add(earthGroup);

function generateEarth() {
  const geometry = new THREE.CylinderGeometry(4, 3, 10, 60, 30, true);
  const material = new THREE.MeshStandardMaterial({
    color: 0x00ffb7,
    wireframe: true,
    fog: false,
  });
  geometry.positionData = [];
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    wave.fromBufferAttribute(geometry.attributes.position, i);
    geometry.positionData.push(wave.clone());
  }
  const earth = new THREE.Mesh(geometry, material);
  earthGroup.add(earth);
}

//STARS
const starGroup = new THREE.Object3D();
scene.add(starGroup);
function generateStar() {
  const ranSize = Math.random() * 0.01 + 0.01;
  const geometry = new THREE.SphereGeometry(ranSize, 8, 8);
  const material = new THREE.MeshStandardMaterial({ color: black, fog: false });
  const star = new THREE.Mesh(geometry, material);
  star.position.set(Math.random() * 18 - 9, Math.random() * 10 - 9, Math.random() * 20 - 30);
  starGroup.add(star);
}

//RESIZE WINDOW
function onWindowResize() {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  renderer.setSize(sizes.width, sizes.height);
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", onWindowResize, false);

//MOUSE EVENT
const mouse = new THREE.Vector2();
function onMouseMove(event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (event.clientY / window.innerHeight) * 2 + 1;
}
window.addEventListener("mousemove", onMouseMove, false);

//INTERSECTION OBSERVER FOR SECTIONS
let options = { rootMargin: "0px", threshold: 0.3 };
const callback = (entries) => {
  entries.forEach((entry) => {
    const { target } = entry;
    if (entry.intersectionRatio >= 0.3) {
      target.classList.add("is-visible");
    }
  });
};
const observer = new IntersectionObserver(callback, options);
document.querySelectorAll("section").forEach((section) => {
  observer.observe(section);
});

//HAMBURGER MENU
const hamburgerLine = document.querySelectorAll(".line");
const subMenu = document.querySelector(".subMenu");
document.querySelector(".hamburger").addEventListener("click", function () {
  if (this.classList.contains("is-active")) {
    this.classList.remove("is-active");
    if (subMenu) subMenu.style.display = "none";
  } else {
    this.classList.add("is-active");
    if (subMenu) subMenu.style.display = "flex";
  }
});

//CONTACT FORM TOGGLE
const contactFormWrap = document.querySelector("#contactForm");
const sendMsgBtn = document.querySelector(".secMail");
const closeFormBtn = document.querySelector("#closeContactForm");

if (sendMsgBtn && contactFormWrap) {
  sendMsgBtn.addEventListener("click", () => {
    contactFormWrap.classList.remove("hidden_layer");
    setTimeout(() => { contactFormWrap.style.opacity = 1; }, 10);
  });
}
if (closeFormBtn && contactFormWrap) {
  closeFormBtn.addEventListener("click", () => {
    contactFormWrap.style.opacity = 0;
    setTimeout(() => { contactFormWrap.classList.add("hidden_layer"); }, 500);
  });
}

// AMBIENT SOUND TOGGLE (Water Lapping Wind.mp3)
const ambientSound = new Audio("./Water Lapping Wind.mp3");
ambientSound.loop = true;
ambientSound.volume = 0.6;
let soundOn = false;
const soundButton = document.querySelector(".sound");

if (soundButton) {
  soundButton.addEventListener("click", function () {
    if (soundOn) {
      ambientSound.pause();
      soundOn = false;
      this.style.opacity = 0.6;
    } else {
      ambientSound.play().then(() => {
        soundOn = true;
        this.style.opacity = 1;
      }).catch(error => {
        console.log("Audio playback prevented by browser policy:", error);
      });
    }
  });
}

//ANIMATION LOOP
const animate = () => {
  particlesGroup.rotation.y += 0.004;
  
  cubesGroup.children.forEach((each) => {
    each.rotation.x += 0.008;
    each.rotation.y += 0.005;
  });

  cubesGroup.rotation.y -= (mouse.x * 4 + cubesGroup.rotation.y) * 0.1;
  cubesGroup.rotation.x -= (-mouse.y * 4 + cubesGroup.rotation.x) * 0.1;

  earthGroup.rotation.y -= 0.005;

  camera.position.lerp(updateCamPos, 0.05);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};

window.scrollTo({ top: 0, behavior: "smooth" });
Array(30).fill().forEach(generateCube);
Array(200).fill().forEach(generateParticle);
generateEarth();
Array(80).fill().forEach(generateStar);
animate();
