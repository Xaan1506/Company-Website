// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger);

// --- THREE.JS SCENE SETUP ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const mainLight = new THREE.SpotLight(0xffffff, 1.2);
mainLight.position.set(5, 8, 5);
scene.add(mainLight);

const redLight = new THREE.PointLight(0xf40000, 2);
redLight.position.set(-5, 3, -2);
scene.add(redLight);

// --- CREATE COCA-COLA LABEL TEXTURE ---
function createCokeLabel() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Red Background
    ctx.fillStyle = '#F40000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Coca-Cola Script (Simulation)
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';

    // Draw "Coca-Cola" across the label
    ctx.font = 'italic 900 140px "Playfair Display", serif';
    ctx.fillText('Coca-Cola', 512, 280);

    // Draw the iconic dynamic ribbon (swoosh)
    ctx.beginPath();
    ctx.moveTo(100, 420);
    ctx.bezierCurveTo(300, 380, 700, 450, 924, 400);
    ctx.lineWidth = 15;
    ctx.strokeStyle = 'white';
    ctx.stroke();

    return new THREE.CanvasTexture(canvas);
}

const cokeTexture = createCokeLabel();
cokeTexture.wrapS = THREE.RepeatWrapping;

// --- 3D CAN MODEL ---
const canGroup = new THREE.Group();
scene.add(canGroup);

// Main Body with Label
const bodyGeo = new THREE.CylinderGeometry(0.85, 0.85, 2.8, 64);
const bodyMat = new THREE.MeshStandardMaterial({
    map: cokeTexture,
    metalness: 0.5,
    roughness: 0.3
});
const canBody = new THREE.Mesh(bodyGeo, bodyMat);
canGroup.add(canBody);

// Silver Top & Bottom (Refined)
const silverMat = new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: 1, roughness: 0.1 });
const capGeo = new THREE.CylinderGeometry(0.85, 0.8, 0.15, 64);
const topCap = new THREE.Mesh(capGeo, silverMat);
topCap.position.y = 1.45;
canGroup.add(topCap);

const bottomCap = topCap.clone();
bottomCap.position.y = -1.45;
bottomCap.rotation.x = Math.PI;
canGroup.add(bottomCap);

// Initial State
canGroup.position.set(3, 0, -1);
camera.position.z = 5;

// --- ANIMATION TIMELINE ---
const tl = gsap.timeline({
    scrollTrigger: {
        trigger: "main",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
    }
});

tl.to(canGroup.position, { x: -3, y: -0.5, z: 1 }, "news")
    .to(canGroup.rotation, { y: Math.PI * 2.5, x: 0.2 }, "news")

    .to(canGroup.position, { x: 3, y: -1, z: 0 }, "trophy")
    .to(canGroup.rotation, { y: -Math.PI * 0.5, x: -0.1 }, "trophy")

    .to(canGroup.position, { x: -3.5, y: 0, z: 2 }, "sponsorship")
    .to(canGroup.rotation, { y: Math.PI, x: 0 }, "sponsorship")
    .to(canGroup.scale, { x: 0.8, y: 0.8, z: 0.8 }, "sponsorship");

// Element Reveals
const reveals = document.querySelectorAll('.reveal');
reveals.forEach(el => {
    ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        onEnter: () => el.classList.add('active'),
        onLeaveBack: () => el.classList.remove('active')
    });
});

// Loader
window.addEventListener('load', () => {
    gsap.to(".loader", {
        opacity: 0, duration: 1, delay: 0.5, onComplete: () => {
            document.querySelector('.loader').style.display = 'none';
        }
    });
});

// Render Loop
function animate() {
    requestAnimationFrame(animate);
    canGroup.rotation.y += 0.003; // Gentle idle spin
    renderer.render(scene, camera);
}
animate();

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Cursor following (Subtle)
window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth) - 0.5;
    const y = (e.clientY / window.innerHeight) - 0.5;
    gsap.to(canGroup.rotation, {
        x: y * 0.3,
        y: (canGroup.rotation.y) + (x * 0.1),
        duration: 1
    });
});
