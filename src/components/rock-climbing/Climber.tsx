import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { RouteConfig, ClimberState } from '../../types/game'
import { getHoldById } from '../../utils/routeGenerator'

interface ClimberProps {
  route: RouteConfig
  climber: ClimberState
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpVec3(a: THREE.Vector3, b: THREE.Vector3, t: number): THREE.Vector3 {
  return new THREE.Vector3(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t))
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

export default function Climber({ route, climber }: ClimberProps) {
  const groupRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)

  const moveProgressRef = useRef(0)
  const prevLeftHandRef = useRef<THREE.Vector3 | null>(null)
  const prevRightHandRef = useRef<THREE.Vector3 | null>(null)
  const prevLeftFootRef = useRef<THREE.Vector3 | null>(null)
  const prevRightFootRef = useRef<THREE.Vector3 | null>(null)

  const limbPositions = useMemo(() => {
    const getPos = (id: string | null): THREE.Vector3 => {
      if (!id) return new THREE.Vector3(0, 0, 0)
      const hold = getHoldById(route, id)
      if (!hold) return new THREE.Vector3(0, 0, 0)
      return new THREE.Vector3(hold.position[0], hold.position[1], hold.position[2] + hold.radius + 0.1)
    }

    return {
      leftHand: getPos(climber.leftHand),
      rightHand: getPos(climber.rightHand),
      leftFoot: getPos(climber.leftFoot),
      rightFoot: getPos(climber.rightFoot),
    }
  }, [route, climber.leftHand, climber.rightHand, climber.leftFoot, climber.rightFoot])

  useFrame((state, delta) => {
    if (!groupRef.current) return

    if (climber.isMoving && climber.movingLimb) {
      moveProgressRef.current = Math.min(1, moveProgressRef.current + delta * 2)
    } else {
      moveProgressRef.current = 0
    }

    const t = easeOutCubic(moveProgressRef.current)

    const leftHandPos = prevLeftHandRef.current
      ? lerpVec3(prevLeftHandRef.current, limbPositions.leftHand, climber.movingLimb === 'leftHand' ? t : 1)
      : limbPositions.leftHand
    const rightHandPos = prevRightHandRef.current
      ? lerpVec3(prevRightHandRef.current, limbPositions.rightHand, climber.movingLimb === 'rightHand' ? t : 1)
      : limbPositions.rightHand
    const leftFootPos = prevLeftFootRef.current
      ? lerpVec3(prevLeftFootRef.current, limbPositions.leftFoot, climber.movingLimb === 'leftFoot' ? t : 1)
      : limbPositions.leftFoot
    const rightFootPos = prevRightFootRef.current
      ? lerpVec3(prevRightFootRef.current, limbPositions.rightFoot, climber.movingLimb === 'rightFoot' ? t : 1)
      : limbPositions.rightFoot

    const bodyCenterY = (leftHandPos.y + rightHandPos.y + leftFootPos.y + rightFootPos.y) / 4
    const bodyCenterX = (leftHandPos.x + rightHandPos.x + leftFootPos.x + rightFootPos.x) / 4
    const bodyZ = 0.3

    if (bodyRef.current) {
      bodyRef.current.position.set(bodyCenterX, bodyCenterY + 0.3, bodyZ)
    }

    const shoulderY = bodyCenterY + 0.6
    const hipY = bodyCenterY

    if (leftArmRef.current) {
      leftArmRef.current.position.set(bodyCenterX - 0.25, shoulderY, bodyZ)
      const targetDir = new THREE.Vector3().subVectors(leftHandPos, leftArmRef.current.position)
      const length = targetDir.length()
      leftArmRef.current.lookAt(leftHandPos)
      leftArmRef.current.rotateX(Math.PI / 2)
      leftArmRef.current.scale.y = Math.max(0.1, length / 0.7)
    }

    if (rightArmRef.current) {
      rightArmRef.current.position.set(bodyCenterX + 0.25, shoulderY, bodyZ)
      const targetDir = new THREE.Vector3().subVectors(rightHandPos, rightArmRef.current.position)
      const length = targetDir.length()
      rightArmRef.current.lookAt(rightHandPos)
      rightArmRef.current.rotateX(Math.PI / 2)
      rightArmRef.current.scale.y = Math.max(0.1, length / 0.7)
    }

    if (leftLegRef.current) {
      leftLegRef.current.position.set(bodyCenterX - 0.15, hipY - 0.2, bodyZ - 0.1)
      const targetDir = new THREE.Vector3().subVectors(leftFootPos, leftLegRef.current.position)
      const length = targetDir.length()
      leftLegRef.current.lookAt(leftFootPos)
      leftLegRef.current.rotateX(Math.PI / 2)
      leftLegRef.current.scale.y = Math.max(0.1, length / 0.8)
    }

    if (rightLegRef.current) {
      rightLegRef.current.position.set(bodyCenterX + 0.15, hipY - 0.2, bodyZ - 0.1)
      const targetDir = new THREE.Vector3().subVectors(rightFootPos, rightLegRef.current.position)
      const length = targetDir.length()
      rightLegRef.current.lookAt(rightFootPos)
      rightLegRef.current.rotateX(Math.PI / 2)
      rightLegRef.current.scale.y = Math.max(0.1, length / 0.8)
    }

    const sway = Math.sin(state.clock.elapsedTime * 2) * 0.02
    if (bodyRef.current) {
      bodyRef.current.rotation.z = sway
    }
  })

  if (!climber.isMoving) {
    prevLeftHandRef.current = limbPositions.leftHand.clone()
    prevRightHandRef.current = limbPositions.rightHand.clone()
    prevLeftFootRef.current = limbPositions.leftFoot.clone()
    prevRightFootRef.current = limbPositions.rightFoot.clone()
  }

  const skinColor = '#FFDAB9'
  const shirtColor = '#E07A3A'
  const pantsColor = '#2c2c2e'

  return (
    <group ref={groupRef}>
      <group ref={bodyRef}>
        <mesh position={[0, 0, 0]} castShadow>
          <capsuleGeometry args={[0.3, 0.6, 4, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>

        <mesh position={[0, 0.65, 0]} castShadow>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>

        <mesh position={[-0.08, 0.7, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0.08, 0.7, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
      </group>

      <group ref={leftArmRef}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
      </group>

      <group ref={rightArmRef}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
      </group>

      <group ref={leftLegRef}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.7, 4, 8]} />
          <meshStandardMaterial color={pantsColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.8, 0.05]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.25]} />
          <meshStandardMaterial color="#8B4513" roughness={0.7} />
        </mesh>
      </group>

      <group ref={rightLegRef}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.7, 4, 8]} />
          <meshStandardMaterial color={pantsColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.8, 0.05]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.25]} />
          <meshStandardMaterial color="#8B4513" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}
