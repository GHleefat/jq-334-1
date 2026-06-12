import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Hold } from '../../types/game'
import * as THREE from 'three'

interface HoldMeshProps {
  hold: Hold
  isReachable: boolean
  isSelected: boolean
  isCurrent: boolean
  onClick: () => void
  limbType?: 'hand' | 'foot' | 'both'
}

export default function HoldMesh({
  hold,
  isReachable,
  isSelected,
  isCurrent,
  onClick,
}: HoldMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (glowRef.current) {
      const scale = isReachable
        ? 1.2 + Math.sin(state.clock.elapsedTime * 3) * 0.1
        : hovered
          ? 1.15
          : 1
      glowRef.current.scale.setScalar(scale)
      const mat = glowRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = isReachable ? 0.6 + Math.sin(state.clock.elapsedTime * 3) * 0.2 : hovered ? 0.5 : 0
    }
    if (meshRef.current && isCurrent) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.1
    }
  })

  const color = isSelected ? '#ffffff' : hold.color

  return (
    <group position={hold.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'default'
        }}
        castShadow
      >
        <sphereGeometry args={[hold.radius, 16, 12]} />
        <meshStandardMaterial
          color={color}
          roughness={0.5}
          metalness={0.3}
          emissive={isCurrent ? color : '#000000'}
          emissiveIntensity={isCurrent ? 0.4 : 0}
        />
      </mesh>

      <mesh ref={glowRef}>
        <sphereGeometry args={[hold.radius * 1.3, 16, 12]} />
        <meshBasicMaterial
          color={hold.color}
          transparent
          opacity={0}
          side={THREE.BackSide}
        />
      </mesh>

      {hold.type === 'rest' && (
        <mesh position={[0, 0, hold.radius * 0.6]}>
          <ringGeometry args={[hold.radius * 0.4, hold.radius * 0.6, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}
