'use client'
import { useEffect, useRef } from 'react'

export default function AboutScene() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mountRef.current) return
    let animId: number

    async function init() {
      const THREE = await import('three')
      const el = mountRef.current!
      const W = el.clientWidth, H = el.clientHeight

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(W, H)
      renderer.setClearColor(0x000000, 0)
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100)
      camera.position.set(0, 0, 6)

      // Lights
      scene.add(new THREE.AmbientLight(0x4c1d95, 0.5))
      const pl1 = new THREE.PointLight(0x8b5cf6, 50, 15)
      pl1.position.set(2, 3, 2)
      scene.add(pl1)
      const pl2 = new THREE.PointLight(0x06b6d4, 40, 15)
      pl2.position.set(-2, -2, 3)
      scene.add(pl2)

      // ── DNA double helix ──
      const helixGroup = new THREE.Group()
      scene.add(helixGroup)

      const sphereMat1 = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x4c1d95, emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.2 })
      const sphereMat2 = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0e4f60, emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.2 })
      const rodMat    = new THREE.MeshStandardMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.5, metalness: 0.5 })

      const sGeo = new THREE.SphereGeometry(0.08, 8, 8)
      const rGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 6)
      const steps = 28
      const helixR = 0.7, helixH = 5, helixSpeed = 1.2

      const strand1: THREE.Mesh[] = []
      const strand2: THREE.Mesh[] = []
      const rods: THREE.Mesh[] = []

      for (let i = 0; i < steps; i++) {
        const t = i / steps
        const angle = t * Math.PI * helixSpeed * 2
        const y = (t - 0.5) * helixH

        // Strand 1
        const s1 = new THREE.Mesh(sGeo, sphereMat1)
        s1.position.set(Math.cos(angle) * helixR, y, Math.sin(angle) * helixR)
        helixGroup.add(s1)
        strand1.push(s1)

        // Strand 2
        const s2 = new THREE.Mesh(sGeo, sphereMat2)
        s2.position.set(Math.cos(angle + Math.PI) * helixR, y, Math.sin(angle + Math.PI) * helixR)
        helixGroup.add(s2)
        strand2.push(s2)

        // Rod connecting them
        if (i % 3 === 0) {
          const rod = new THREE.Mesh(rGeo, rodMat)
          const mid = new THREE.Vector3().addVectors(s1.position, s2.position).multiplyScalar(0.5)
          rod.position.copy(mid)
          const dir = new THREE.Vector3().subVectors(s2.position, s1.position)
          rod.scale.y = dir.length()
          rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize())
          helixGroup.add(rod)
          rods.push(rod)
        }
      }

      // ── Floating geometric shapes ──
      const floaters: { mesh: THREE.Mesh; vel: THREE.Vector3; rot: THREE.Vector3 }[] = []
      const shapes = [
        new THREE.OctahedronGeometry(0.18),
        new THREE.TetrahedronGeometry(0.15),
        new THREE.IcosahedronGeometry(0.12, 0),
        new THREE.OctahedronGeometry(0.10),
        new THREE.TetrahedronGeometry(0.20),
        new THREE.IcosahedronGeometry(0.14, 0),
      ]
      shapes.forEach((geo, i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0x7c3aed : 0x0891b2,
          metalness: 0.9, roughness: 0.1,
          transparent: true, opacity: 0.7,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 2 - 1
        )
        scene.add(mesh)
        floaters.push({
          mesh,
          vel: new THREE.Vector3((Math.random()-.5)*.004, (Math.random()-.5)*.004, (Math.random()-.5)*.002),
          rot: new THREE.Vector3(Math.random()*.015, Math.random()*.015, Math.random()*.01),
        })
      })

      const onResize = () => {
        const w = el.clientWidth, h = el.clientHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
      window.addEventListener('resize', onResize)

      let time = 0
      function animate() {
        animId = requestAnimationFrame(animate)
        time += 0.008

        helixGroup.rotation.y = time * 0.4

        // Bounce floaters
        floaters.forEach(f => {
          f.mesh.position.add(f.vel)
          f.mesh.rotation.x += f.rot.x
          f.mesh.rotation.y += f.rot.y
          if (Math.abs(f.mesh.position.x) > 2.5) f.vel.x *= -1
          if (Math.abs(f.mesh.position.y) > 2.5) f.vel.y *= -1
        })

        pl1.position.x = Math.cos(time * 0.5) * 3
        pl1.position.z = Math.sin(time * 0.5) * 3
        pl2.position.x = Math.cos(time * 0.3 + 2) * 3
        pl2.position.z = Math.sin(time * 0.3 + 2) * 3

        renderer.render(scene, camera)
      }
      animate()

      return () => {
        cancelAnimationFrame(animId)
        window.removeEventListener('resize', onResize)
        renderer.dispose()
        if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
      }
    }

    let cleanup: (() => void) | undefined
    init().then(fn => { cleanup = fn })
    return () => { cleanup?.() }
  }, [])

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
}
