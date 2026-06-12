import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface CameraControllerProps {
  targetHeight: number
  wallHeight: number
}

export default function CameraController({ targetHeight, wallHeight }: CameraControllerProps) {
  const { camera } = useThree()
  const targetPosRef = useRef(new THREE.Vector3(0, 5, 10))
  const currentHeightRef = useRef(0)

  useEffect(() => {
    camera.position.set(0, 5, 10)
    camera.lookAt(0, 5, 0)
  }, [camera])

  useFrame((_, delta) => {
    const targetY = Math.max(3, Math.min(wallHeight - 2, targetHeight + 2))

    currentHeightRef.current += (targetY - currentHeightRef.current) * Math.min(1, delta * 3)

    const targetCamY = currentHeightRef.current + 1
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, delta * 2)

    const lookAtY = currentHeightRef.current
    const lookAt = new THREE.Vector3(0, lookAtY, 0)
    camera.lookAt(lookAt)
  })

  return null
}
