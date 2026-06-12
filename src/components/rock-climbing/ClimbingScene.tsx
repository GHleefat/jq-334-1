import { useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import RockWall from './RockWall'
import HoldMesh from './HoldMesh'
import Climber from './Climber'
import CameraController from './CameraController'

interface ClimbingSceneProps {
  onHeightUpdate?: (height: number) => void
}

export default function ClimbingScene({ onHeightUpdate }: ClimbingSceneProps) {
  const {
    route,
    climber,
    status,
    selectedLimb,
    moveLimb,
    selectLimb,
    getReachableHolds,
    getCurrentHeight,
    tickTime,
    recoverStamina,
  } = useGameStore()

  useEffect(() => {
    if (status !== 'playing') return

    const interval = setInterval(() => {
      tickTime()
      recoverStamina()
      onHeightUpdate?.(getCurrentHeight())
    }, 100)

    return () => clearInterval(interval)
  }, [status, tickTime, recoverStamina, getCurrentHeight, onHeightUpdate])

  const reachableHolds = useMemo(() => {
    if (!selectedLimb || !route) return new Set<string>()
    return new Set(getReachableHolds(selectedLimb))
  }, [selectedLimb, route, getReachableHolds])

  const currentHoldIds = useMemo(() => {
    return new Set([
      climber.leftHand,
      climber.rightHand,
      climber.leftFoot,
      climber.rightFoot,
    ].filter(Boolean) as string[])
  }, [climber])

  if (!route) return null

  const handleHoldClick = (holdId: string) => {
    if (status !== 'playing' || climber.isMoving) return

    if (selectedLimb && reachableHolds.has(holdId)) {
      moveLimb(selectedLimb, holdId)
      return
    }

    if (holdId === climber.leftHand) {
      selectLimb('leftHand')
    } else if (holdId === climber.rightHand) {
      selectLimb('rightHand')
    } else if (holdId === climber.leftFoot) {
      selectLimb('leftFoot')
    } else if (holdId === climber.rightFoot) {
      selectLimb('rightFoot')
    } else {
      selectLimb(null)
    }
  }

  return (
    <Canvas
      shadows
      camera={{ position: [0, 5, 10], fov: 50 }}
      style={{ background: 'linear-gradient(to bottom, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}
    >
      <ambientLight intensity={0.4} color="#ffeedd" />
      <directionalLight
        position={[0, route.wallHeight, 5]}
        intensity={1}
        color="#fff5e6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight
        position={[-5, route.wallHeight / 2, 3]}
        angle={0.5}
        intensity={0.5}
        color="#ffccaa"
      />
      <spotLight
        position={[5, route.wallHeight / 2, 3]}
        angle={0.5}
        intensity={0.5}
        color="#ffccaa"
      />

      <Stars radius={50} depth={30} count={800} factor={2} fade speed={0.5} />

      <RockWall width={route.wallWidth + 2} height={route.wallHeight + 2} />

      <mesh position={[0, -0.5, -1]} receiveShadow>
        <boxGeometry args={[route.wallWidth + 4, 1, 4]} />
        <meshStandardMaterial color="#2d2d2f" roughness={0.9} />
      </mesh>

      {route.holds.map((hold) => (
        <HoldMesh
          key={hold.id}
          hold={hold}
          isReachable={reachableHolds.has(hold.id)}
          isSelected={false}
          isCurrent={currentHoldIds.has(hold.id)}
          onClick={() => handleHoldClick(hold.id)}
        />
      ))}

      <Climber route={route} climber={climber} />

      <CameraController
        targetHeight={getCurrentHeight()}
        wallHeight={route.wallHeight}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={5}
        maxDistance={20}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2 - 0.1}
        target={[0, getCurrentHeight(), 0]}
      />
    </Canvas>
  )
}
