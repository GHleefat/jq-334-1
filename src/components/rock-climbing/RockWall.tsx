import { useMemo } from 'react'
import * as THREE from 'three'

interface RockWallProps {
  width: number
  height: number
}

export default function RockWall({ width, height }: RockWallProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')!

    const gradient = ctx.createLinearGradient(0, 0, 0, 512)
    gradient.addColorStop(0, '#4a4a4c')
    gradient.addColorStop(0.5, '#3a3a3c')
    gradient.addColorStop(1, '#2d2d2f')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)

    for (let i = 0; i < 500; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const r = Math.random() * 3 + 1
      const alpha = Math.random() * 0.3
      ctx.fillStyle = `rgba(60, 60, 62, ${alpha})`
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    for (let i = 0; i < 100; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const w = Math.random() * 20 + 5
      const h = Math.random() * 3 + 1
      const alpha = Math.random() * 0.2
      ctx.fillStyle = `rgba(80, 80, 82, ${alpha})`
      ctx.fillRect(x, y, w, h)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(2, height / 3)
    return tex
  }, [height])

  return (
    <mesh position={[0, height / 2, -0.5]} receiveShadow>
      <boxGeometry args={[width, height, 1]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.9}
        metalness={0.1}
        color="#4a4a4c"
      />
    </mesh>
  )
}
