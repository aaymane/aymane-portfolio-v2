'use client'
import { useEffect, useRef } from 'react'

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mountRef.current) return
    let animId: number

    async function init() {
      const THREE = await import('three')
      const el = mountRef.current!
      const W = el.clientWidth, H = el.clientHeight

      // Renderer
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(W, H)
      renderer.setClearColor(0x000000, 0)
      el.appendChild(renderer.domElement)

      // Scene & camera
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100)
      camera.position.set(0, 0, 5)

      // Lights
      const amb = new THREE.AmbientLight(0x6d28d9, 0.4)
      scene.add(amb)
      const pt1 = new THREE.PointLight(0x8b5cf6, 80, 20)
      pt1.position.set(3, 3, 3)
      scene.add(pt1)
      const pt2 = new THREE.PointLight(0x06b6d4, 60, 20)
      pt2.position.set(-3, -2, 2)
      scene.add(pt2)
      const pt3 = new THREE.PointLight(0xa78bfa, 40, 15)
      pt3.position.set(0, 4, -2)
      scene.add(pt3)

      // ── Main morphing sphere ──
      const sGeo = new THREE.IcosahedronGeometry(1.4, 6)
      const sMat = new THREE.MeshStandardMaterial({
        color: 0x6d28d9,
        metalness: 0.9,
        roughness: 0.1,
        wireframe: false,
      })
      const sphere = new THREE.Mesh(sGeo, sMat)
      sphere.position.set(2.2, 0, 0)
      scene.add(sphere)

      // Store original positions for morphing
      const posAttr = sGeo.attributes.position
      const origPos = new Float32Array(posAttr.array)

      // ── Wireframe overlay ──
      const wGeo = new THREE.IcosahedronGeometry(1.45, 3)
      const wMat = new THREE.MeshBasicMaterial({
        color: 0xa78bfa,
        wireframe: true,
        transparent: true,
        opacity: 0.15,
      })
      const wire = new THREE.Mesh(wGeo, wMat)
      wire.position.copy(sphere.position)
      scene.add(wire)

      // ── Floating torus ──
      const tGeo = new THREE.TorusGeometry(2.2, 0.015, 8, 80)
      const tMat = new THREE.MeshBasicMaterial({ color: 0x6d28d9, transparent: true, opacity: 0.3 })
      const torus1 = new THREE.Mesh(tGeo, tMat)
      torus1.position.copy(sphere.position)
      torus1.rotation.x = Math.PI / 3
      scene.add(torus1)

      const tGeo2 = new THREE.TorusGeometry(2.5, 0.01, 8, 80)
      const tMat2 = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.2 })
      const torus2 = new THREE.Mesh(tGeo2, tMat2)
      torus2.position.copy(sphere.position)
      torus2.rotation.x = -Math.PI / 4
      torus2.rotation.z = Math.PI / 6
      scene.add(torus2)

      // ── Particle system ──
      const pCount = 2000
      const pPos = new Float32Array(pCount * 3)
      const pCol = new Float32Array(pCount * 3)
      for (let i = 0; i < pCount; i++) {
        const r = 6 + Math.random() * 6
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        pPos[i*3]   = r * Math.sin(phi) * Math.cos(theta)
        pPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta)
        pPos[i*3+2] = r * Math.cos(phi)
        const t = Math.random()
        // purple to cyan gradient
        pCol[i*3]   = 0.43 + t * (0.13 - 0.43)
        pCol[i*3+1] = 0.18 + t * (0.71 - 0.18)
        pCol[i*3+2] = 0.85 + t * (0.94 - 0.85)
      }
      const pGeo = new THREE.BufferGeometry()
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
      const pMat = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.7 })
      const particles = new THREE.Points(pGeo, pMat)
      scene.add(particles)

      // ── Small orbiting spheres ──
      const orbiters: THREE.Mesh[] = []
      const orbData = [
        { r: 2.4, speed: 0.7, size: 0.08, color: 0x06b6d4, phase: 0 },
        { r: 2.8, speed: 0.4, size: 0.05, color: 0xa78bfa, phase: 1.2 },
        { r: 3.2, speed: 0.55, size: 0.06, color: 0x8b5cf6, phase: 2.5 },
        { r: 2.0, speed: 0.9, size: 0.04, color: 0x22d3ee, phase: 4.0 },
      ]
      orbData.forEach(o => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(o.size, 8, 8),
          new THREE.MeshStandardMaterial({ color: o.color, emissive: o.color, emissiveIntensity: 0.6, metalness: 0.8, roughness: 0.2 })
        )
        scene.add(m)
        orbiters.push(m)
      })

      // Mouse interaction
      let mouseX = 0, mouseY = 0
      const onMouse = (e: MouseEvent) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2
        mouseY = -(e.clientY / window.innerHeight - 0.5) * 2
      }
      window.addEventListener('mousemove', onMouse)

      // Resize
      const onResize = () => {
        const w = el.clientWidth, h = el.clientHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
      window.addEventListener('resize', onResize)

      // Animate
      let t = 0
      const clock = new THREE.Clock()

      function animate() {
        animId = requestAnimationFrame(animate)
        const dt = clock.getDelta()
        t += dt

        // Morph sphere vertices
        const pos = sGeo.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const ox = origPos[i*3], oy = origPos[i*3+1], oz = origPos[i*3+2]
          const noise = Math.sin(ox * 2.5 + t * 0.8) * Math.cos(oy * 2.5 + t * 0.6) * Math.sin(oz * 2 + t * 0.7)
          const scale = 1 + noise * 0.12
          pos.setXYZ(i, ox * scale, oy * scale, oz * scale)
        }
        pos.needsUpdate = true
        sGeo.computeVertexNormals()

        // Rotate
        sphere.rotation.x = t * 0.12
        sphere.rotation.y = t * 0.18
        wire.rotation.x = -t * 0.08
        wire.rotation.y = t * 0.14
        torus1.rotation.y = t * 0.3
        torus1.rotation.z = t * 0.15
        torus2.rotation.x = t * 0.2
        torus2.rotation.z = -t * 0.1

        // Orbiters
        orbData.forEach((o, i) => {
          const angle = t * o.speed + o.phase
          orbiters[i].position.set(
            sphere.position.x + Math.cos(angle) * o.r,
            Math.sin(angle * 1.3) * 0.8,
            sphere.position.z + Math.sin(angle) * o.r * 0.6
          )
        })

        // Mouse parallax
        camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.04
        camera.position.y += (mouseY * 0.3 - camera.position.y) * 0.04
        camera.lookAt(scene.position)

        // Particles slow rotation
        particles.rotation.y = t * 0.02
        particles.rotation.x = t * 0.01

        // Point lights orbit
        pt1.position.x = Math.cos(t * 0.5) * 4
        pt1.position.z = Math.sin(t * 0.5) * 4
        pt2.position.x = Math.cos(t * 0.3 + Math.PI) * 3
        pt2.position.z = Math.sin(t * 0.3 + Math.PI) * 3

        renderer.render(scene, camera)
      }
      animate()

      return () => {
        cancelAnimationFrame(animId)
        window.removeEventListener('mousemove', onMouse)
        window.removeEventListener('resize', onResize)
        renderer.dispose()
        if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
      }
    }

    let cleanup: (() => void) | undefined
    init().then(fn => { cleanup = fn })
    return () => { cleanup?.() }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
}
