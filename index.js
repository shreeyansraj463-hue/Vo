import * as THREE from "https://esm.sh/three@0.148.0";
import { makeNoise4D } from "https://esm.sh/open-simplex-noise@2.5.0";

// VARIABLES
const sizes = { width: window.innerWidth, height: window.innerHeight };
const white = 0xffffff, black = 0x000000, yellow = 0xffc800, red = 0xff0000, purple = 0xa200ff, pink = 0xff7dcd, lightYellow = 0xffe97d;

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(black);
scene.fog = new THREE.Fog(black, 4, 6);

// LIGHTS
const lightTop = new THREE.PointLight(yellow, 10);
lightTop.position.set(5, 5, 2);
const lightBack = new THREE.SpotLight(red, 2);
lightBack.position.set(0, -3, -1);
const rectLight = new THREE.RectAreaLight(purple, 20, 2, 2);
rectLight.position.set(1, 1, 1);
rectLight.lookAt(0, 0, 0);
scene.add(lightTop, lightBack, rectLight);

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

// CAMERA & RENDERER
let updateCamPos = new THREE.Vector3(-0.3, 0, 5);
const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 1, 500);
camera.position.set(-0.3, 0, 5);
scene.add(camera);

const canvas = document.querySelector(".webgl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearAlpha(0);

// GENERATORS
function spaceRandom(num = 1) { return -Math.random() * num + Math.random() * num; }

const cubesGroup = new THREE.Object3D();
scene.add(cubesGroup);
function generateCube() {
  const geometry = new THREE.IcosahedronGeometry(1);
  const material = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, metalness: 0.5 });
  const cube = new THREE.Mesh(geometry, material);
  cube.position.set(spaceRandom(), spaceRandom(), spaceRandom());
  const newScale = spaceRandom(0.3);
  cube.scale.set(newScale, newScale, newScale);
  cube.rotation.set(spaceRandom(Math.PI), spaceRandom(Math.PI), spaceRandom(Math.PI));
  cubesGroup.add(cube);
}

const particlesGroup = new THREE.Object3D();
scene.add(particlesGroup);
function generateParticle() {
  const geometry = new THREE.CircleGeometry(0.1, 5);
  const material = new THREE.MeshPhysicalMaterial({ color: white, side: THREE.DoubleSide });
  const particle = new THREE.Mesh(geometry, material);
  particle.position.set(spaceRandom(2), spaceRandom(2), spaceRandom(2));
  particle.rotation.set(spaceRandom(), spaceRandom(), spaceRandom());
  const scale = 0.001 + Math.abs(spaceRandom(0.03));
  particle.scale.set(scale, scale, scale);
  particlesGroup.add(particle);
}

const earthGroup = new THREE.Object3D();
earthGroup.position.set(0, 0, -10);
earthGroup.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
scene.add(earthGroup);
function generateEarth() {
  const geometry = new THREE.CylinderGeometry(4, 3, 10, 60, 30, true);
  const material = new THREE.MeshStandardMaterial({ color: 0x00ffb7, wireframe: true, fog: false });
  const earth = new THREE.Mesh(geometry, material);
  earthGroup.add(earth);
}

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

Array(30).fill().forEach(generateCube);
Array(200).fill().forEach(generateParticle);
generateEarth();
Array(80).fill().forEach(generateStar);

// EVENT LISTENERS & OBSERVERS
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth; sizes.height = window.innerHeight;
  renderer.setSize(sizes.width, sizes.height);
  camera.aspect = sizes.width / sizes.height; camera.updateProjectionMatrix();
});

const mouse = new THREE.Vector2();
window.addEventListener("mousemove", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (event.clientY / window.innerHeight) * 2 + 1;
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => { if (entry.intersectionRatio >= 0.2) entry.target.classList.add("is-visible"); });
}, { rootMargin: "0px", threshold: 0.2 });
document.querySelectorAll("section").forEach(section => observer.observe(section));

// UI INTERACTIONS
document.querySelector(".hamburger").addEventListener("click", function () {
  this.classList.toggle("is-active");
  const subMenu = document.querySelector(".subMenu");
  subMenu.style.display = subMenu.style.display === "none" ? "flex" : "none";
});

const contactFormWrap = document.querySelector("#contactForm");
document.querySelector("#openContactBtn").addEventListener("click", () => {
  contactFormWrap.classList.remove("hidden_layer");
  setTimeout(() => contactFormWrap.style.opacity = 1, 10);
});
document.querySelector("#closeContactForm").addEventListener("click", () => {
  contactFormWrap.style.opacity = 0;
  setTimeout(() => contactFormWrap.classList.add("hidden_layer"), 500);
});
document.querySelector(".backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// AUDIO
const ambientSound = new Audio("./Water Lapping Wind.mp3");
ambientSound.loop = true; ambientSound.volume = 0.6;
let soundOn = false;
document.querySelector(".sound").addEventListener("click", function () {
  if (soundOn) { ambientSound.pause(); soundOn = false; this.style.opacity = 0.6; } 
  else { ambientSound.play().catch(e => console.log(e)); soundOn = true; this.style.opacity = 1; }
});

// ANIMATION LOOP
const animate = () => {
  particlesGroup.rotation.y += 0.004;
  cubesGroup.children.forEach(each => { each.rotation.x += 0.008; each.rotation.y += 0.005; });
  cubesGroup.rotation.y -= (mouse.x * 4 + cubesGroup.rotation.y) * 0.1;
  cubesGroup.rotation.x -= (-mouse.y * 4 + cubesGroup.rotation.x) * 0.1;
  earthGroup.rotation.y -= 0.005;
  camera.position.lerp(updateCamPos, 0.05);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};
animate();
