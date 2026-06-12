import { useState, useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import type { Difficulty } from '../../types/game'
import ClimbingScene from './ClimbingScene'
import GameHUD from './GameHUD'
import DifficultySelect from './DifficultySelect'
import ResultScreen from './ResultScreen'

export default function RockClimbingGame() {
  const { status, route, climber, timeSeconds, selectedLimb, startGame, resetGame, getCurrentHeight } = useGameStore()
  const [currentHeight, setCurrentHeight] = useState(0)

  useEffect(() => {
    if (route) {
      setCurrentHeight(getCurrentHeight())
    }
  }, [route, getCurrentHeight])

  const handleStart = (difficulty: Difficulty) => {
    startGame(difficulty)
  }

  const handleRestart = () => {
    if (route) {
      startGame(route.difficulty)
    }
  }

  const handleBackToMenu = () => {
    resetGame()
  }

  if (status === 'idle') {
    return <DifficultySelect onStart={handleStart} />
  }

  return (
    <div className="w-full h-screen relative overflow-hidden">
      <ClimbingScene onHeightUpdate={setCurrentHeight} />

      <GameHUD
        stamina={climber.stamina}
        timeSeconds={timeSeconds}
        height={currentHeight}
        wallHeight={route?.wallHeight || 20}
        selectedLimb={selectedLimb}
      />

      {(status === 'success' || status === 'failed') && (
        <ResultScreen onRestart={handleRestart} onBackToMenu={handleBackToMenu} />
      )}

      <button
        onClick={handleBackToMenu}
        className="absolute top-4 left-4 z-30 bg-black/40 hover:bg-black/60 text-white px-4 py-2 rounded-lg text-sm transition-colors"
      >
        ← 返回
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/40 backdrop-blur-sm rounded-xl px-6 py-3 text-white/80 text-sm">
        <span className="mr-4">🖱️ 点击手脚选中</span>
        <span>点击可达岩点移动</span>
      </div>

      <div className="absolute bottom-4 right-4 z-10 flex gap-2">
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-white/80 text-xs">通用</span>
        </div>
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-white/80 text-xs">手点</span>
        </div>
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-white/80 text-xs">脚点</span>
        </div>
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2">
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <span className="text-white/80 text-xs">休息</span>
        </div>
      </div>
    </div>
  )
}
