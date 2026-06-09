import './style.css'
import * as THREE from 'three'
import { gsap } from 'gsap'

const canvas = document.getElementById('webgl')
const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.2

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.5)
scene.add(ambientLight)

const pointLight1 = new THREE.PointLight(0x667eea, 2, 20)
pointLight1.position.set(3, 3, 3)
scene.add(pointLight1)

const pointLight2 = new THREE.PointLight(0x764ba2, 2, 20)
pointLight2.position.set(-3, -2, 2)
scene.add(pointLight2)

const pointLight3 = new THREE.PointLight(0xf093fb, 1.5, 15)
pointLight3.position.set(0, 4, -3)
scene.add(pointLight3)

// Central torus knot
const torusKnotGeo = new THREE.TorusKnotGeometry(1.2, 0.4, 200, 32)
const torusKnotMat = new THREE.MeshStandardMaterial({
  color: 0x667eea,
  metalness: 0.9,
  roughness: 0.15,
  emissive: 0x1a1a3e,
  emissiveIntensity: 0.3,
})
const torusKnot = new THREE.Mesh(torusKnotGeo, torusKnotMat)
scene.add(torusKnot)

// Floating icosahedrons
const icoGeo = new THREE.IcosahedronGeometry(0.4, 1)
const icoMat = new THREE.MeshStandardMaterial({
  color: 0x764ba2,
  metalness: 0.8,
  roughness: 0.2,
  wireframe: true,
})

const icosahedrons = []
for (let i = 0; i < 8; i++) {
  const mesh = new THREE.Mesh(icoGeo, icoMat.clone())
  const angle = (i / 8) * Math.PI * 2
  const radius = 3 + Math.random() * 1.5
  mesh.position.set(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 4,
    Math.sin(angle) * radius - 2
  )
  mesh.userData = { angle, radius, speed: 0.2 + Math.random() * 0.3, yOffset: mesh.position.y }
  scene.add(mesh)
  icosahedrons.push(mesh)
}

// Particle system
const particleCount = 2000
const particleGeo = new THREE.BufferGeometry()
const positions = new Float32Array(particleCount * 3)
const colors = new Float32Array(particleCount * 3)
const sizes = new Float32Array(particleCount)

for (let i = 0; i < particleCount; i++) {
  const i3 = i * 3
  positions[i3] = (Math.random() - 0.5) * 30
  positions[i3 + 1] = (Math.random() - 0.5) * 30
  positions[i3 + 2] = (Math.random() - 0.5) * 30

  const color = new THREE.Color()
  color.setHSL(0.7 + Math.random() * 0.2, 0.8, 0.5 + Math.random() * 0.3)
  colors[i3] = color.r
  colors[i3 + 1] = color.g
  colors[i3 + 2] = color.b

  sizes[i] = Math.random() * 3 + 1
}

particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

const particleMat = new THREE.PointsMaterial({
  size: 0.02,
  vertexColors: true,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true,
})

const particles = new THREE.Points(particleGeo, particleMat)
scene.add(particles)

// Orbiting rings
const ringGeo = new THREE.TorusGeometry(2.5, 0.02, 16, 100)
const ringMat = new THREE.MeshBasicMaterial({ color: 0x667eea, transparent: true, opacity: 0.4 })
const ring1 = new THREE.Mesh(ringGeo, ringMat)
ring1.rotation.x = Math.PI / 3
scene.add(ring1)

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(3, 0.015, 16, 100),
  new THREE.MeshBasicMaterial({ color: 0x764ba2, transparent: true, opacity: 0.3 })
)
ring2.rotation.x = -Math.PI / 4
ring2.rotation.y = Math.PI / 6
scene.add(ring2)

// Mouse tracking
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
window.addEventListener('mousemove', (e) => {
  mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2
  mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2
})

// Scroll tracking
let scrollY = 0
window.addEventListener('scroll', () => {
  scrollY = window.scrollY
})

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// Intro animation
const loader = document.getElementById('loader')
window.addEventListener('load', () => {
  gsap.to(torusKnot.scale, { x: 1, y: 1, z: 1, duration: 1.5, ease: 'elastic.out(1, 0.5)', delay: 0.3 })
  gsap.to(torusKnot.rotation, { y: Math.PI * 2, duration: 2, ease: 'power2.out', delay: 0.3 })

  icosahedrons.forEach((ico, i) => {
    gsap.from(ico.scale, { x: 0, y: 0, z: 0, duration: 1, ease: 'back.out(2)', delay: 0.5 + i * 0.1 })
  })

  setTimeout(() => {
    loader.classList.add('hidden')
  }, 800)
})

// CTA click — camera zoom + rotation burst
document.querySelector('.cta').addEventListener('click', () => {
  gsap.to(camera.position, { z: 3, duration: 1, ease: 'power2.inOut', yoyo: true, repeat: 1 })
  gsap.to(torusKnot.rotation, { x: '+=3', y: '+=6', duration: 1.5, ease: 'power2.out' })

  icosahedrons.forEach((ico) => {
    gsap.to(ico.position, {
      x: ico.position.x * 1.5,
      y: ico.position.y * 1.5,
      z: ico.position.z * 1.5,
      duration: 0.8,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1,
    })
  })
})

// Animation loop
const clock = new THREE.Clock()

function animate() {
  requestAnimationFrame(animate)

  const elapsed = clock.getElapsedTime()

  // Smooth mouse follow
  mouse.x += (mouse.targetX - mouse.x) * 0.05
  mouse.y += (mouse.targetY - mouse.y) * 0.05

  // Torus knot rotation + mouse influence
  torusKnot.rotation.x = elapsed * 0.3 + mouse.y * 0.3
  torusKnot.rotation.y = elapsed * 0.5 + mouse.x * 0.3

  // Scroll-based camera movement
  const scrollFactor = scrollY / (document.body.scrollHeight - window.innerHeight || 1)
  camera.position.y = -scrollFactor * 4
  camera.position.z = 5 + scrollFactor * 3

  // Orbiting icosahedrons
  icosahedrons.forEach((ico) => {
    const d = ico.userData
    const t = elapsed * d.speed + d.angle
    ico.position.x = Math.cos(t) * d.radius
    ico.position.z = Math.sin(t) * d.radius - 2
    ico.position.y = d.yOffset + Math.sin(elapsed * 0.5 + d.angle) * 0.5
    ico.rotation.x = elapsed * 0.5
    ico.rotation.y = elapsed * 0.3
  })

  // Rings rotation
  ring1.rotation.z = elapsed * 0.2
  ring2.rotation.z = -elapsed * 0.15

  // Particle drift
  particles.rotation.y = elapsed * 0.02
  particles.rotation.x = elapsed * 0.01

  // Light orbit
  pointLight1.position.x = Math.sin(elapsed * 0.7) * 4
  pointLight1.position.z = Math.cos(elapsed * 0.7) * 4
  pointLight2.position.x = Math.sin(elapsed * 0.5 + 2) * 3
  pointLight2.position.y = Math.cos(elapsed * 0.5 + 2) * 3

  renderer.render(scene, camera)
}

torusKnot.scale.set(0, 0, 0)
animate()
