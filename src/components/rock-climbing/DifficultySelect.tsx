import { useGameStore } from '../../store/gameStore'
import type { Difficulty } from '../../types/game'
import { formatTime } from '../../utils/format'

interface DifficultySelectProps {
  onStart: (difficulty: Difficulty) => void
}

const difficulties: { key: Difficulty; name: string; desc: string; color: string; holds: string }[] = [
  { key: 'easy', name: '初级', desc: '岩点密集，适合新手', color: 'from-green-500 to-green-600', holds: '约22个岩点' },
  { key: 'medium', name: '中级', desc: '需要规划路线', color: 'from-yellow-500 to-orange-500', holds: '约32个岩点' },
  { key: 'hard', name: '高级', desc: '岩点稀疏，挑战极限', color: 'from-red-500 to-red-700', holds: '约42个岩点' },
]

export default function DifficultySelect({ onStart }: DifficultySelectProps) {
  const { records } = useGameStore()

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
          🧗 室内攀岩挑战
        </h1>
        <p className="text-gray-400 text-lg">选择难度路线，向上攀爬，挑战极限</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full mb-12">
        {difficulties.map((diff) => (
          <button
            key={diff.key}
            onClick={() => onStart(diff.key)}
            className={`group relative bg-gradient-to-br ${diff.color} rounded-2xl p-6 text-left transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-black/50`}
          >
            <div className="absolute inset-0 bg-black/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-white mb-2">{diff.name}</h3>
              <p className="text-white/80 text-sm mb-4">{diff.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs">{diff.holds}</span>
                <span className="text-white font-medium text-sm group-hover:translate-x-1 transition-transform">
                  开始 →
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 max-w-2xl w-full">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span>📋</span> 历史记录
        </h2>
        {records.length === 0 ? (
          <p className="text-gray-500 text-center py-8">暂无记录，开始你的第一次攀登吧！</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {records.slice(0, 10).map((record, index) => (
              <div
                key={record.id}
                className="flex items-center justify-between bg-white/5 rounded-lg p-3 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 font-mono text-sm w-6">#{index + 1}</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    record.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                    record.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {record.difficulty === 'easy' ? '初级' : record.difficulty === 'medium' ? '中级' : '高级'}
                  </span>
                  <span className={record.completed ? 'text-green-400' : 'text-red-400'}>
                    {record.completed ? '✓ 完成' : '✗ 失败'}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-400">
                    高度: <span className="text-white font-medium">{record.maxHeight.toFixed(1)}m</span>
                  </span>
                  <span className="text-gray-400 font-mono">{formatTime(record.timeSeconds)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 text-gray-500 text-sm text-center">
        <p>💡 提示：点击角色的手脚选中，再点击可达岩点移动</p>
        <p className="mt-1">🟢 绿色=通用点 🔴 红色=手点 🔵 蓝色=脚点 🟡 黄色=休息点</p>
      </div>
    </div>
  )
}
