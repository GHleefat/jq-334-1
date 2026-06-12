import { useGameStore } from '../../store/gameStore'
import { formatTime } from '../../utils/format'
import type { Difficulty } from '../../types/game'

interface ResultScreenProps {
  onRestart: () => void
  onBackToMenu: () => void
}

export default function ResultScreen({ onRestart, onBackToMenu }: ResultScreenProps) {
  const { status, timeSeconds, maxHeight, route } = useGameStore()
  const isWin = status === 'success'

  const difficultyNames: Record<Difficulty, string> = {
    easy: '初级',
    medium: '中级',
    hard: '高级',
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/60 backdrop-blur-sm">
      <div className={`bg-gradient-to-br ${isWin ? 'from-yellow-900/90 to-orange-900/90' : 'from-gray-800/90 to-gray-900/90'} rounded-3xl p-8 max-w-md w-full mx-4 text-center transform animate-bounce-in`}>
        <div className="text-6xl mb-4">
          {isWin ? '🏆' : '💥'}
        </div>

        <h2 className={`text-4xl font-bold mb-2 ${isWin ? 'text-yellow-300' : 'text-white'}`}>
          {isWin ? '登顶成功！' : '跌落了...'}
        </h2>

        <p className="text-gray-300 mb-6">
          {isWin ? '太棒了！你成功征服了这条路线' : '别灰心，再试一次吧'}
        </p>

        <div className="bg-black/30 rounded-2xl p-6 mb-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">难度</span>
            <span className="text-white font-medium">
              {route ? difficultyNames[route.difficulty] : '-'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400">用时</span>
            <span className="text-white font-mono text-xl font-bold">
              {formatTime(timeSeconds)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400">
              {isWin ? '岩壁高度' : '最高到达'}
            </span>
            <span className="text-white font-bold text-xl">
              {maxHeight.toFixed(1)}m
            </span>
          </div>
          {route && (
            <div className="flex justify-between items-center">
              <span className="text-gray-400">完成度</span>
              <span className="text-white font-medium">
                {((maxHeight / route.wallHeight) * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <button
            onClick={onBackToMenu}
            className="flex-1 py-3 px-6 bg-gray-600 hover:bg-gray-500 text-white font-medium rounded-xl transition-colors"
          >
            返回菜单
          </button>
          <button
            onClick={onRestart}
            className={`flex-1 py-3 px-6 ${isWin ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-900' : 'bg-orange-500 hover:bg-orange-400 text-white'} font-bold rounded-xl transition-colors`}
          >
            再来一次
          </button>
        </div>
      </div>
    </div>
  )
}
