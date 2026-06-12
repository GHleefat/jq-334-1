import { formatTime } from '../../utils/format'

interface GameHUDProps {
  stamina: number
  timeSeconds: number
  height: number
  wallHeight: number
  selectedLimb: string | null
}

export default function GameHUD({ stamina, timeSeconds, height, wallHeight, selectedLimb }: GameHUDProps) {
  const staminaColor = stamina > 60 ? 'bg-green-500' : stamina > 30 ? 'bg-yellow-500' : 'bg-red-500'

  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none z-10">
      <div className="flex justify-between items-start max-w-4xl mx-auto">
        <div className="bg-black/40 backdrop-blur-sm rounded-xl p-4 min-w-[200px]">
          <div className="text-xs text-gray-300 mb-1 font-medium">耐力</div>
          <div className="h-4 bg-gray-700/50 rounded-full overflow-hidden">
            <div
              className={`h-full ${staminaColor} transition-all duration-300 rounded-full`}
              style={{ width: `${stamina}%` }}
            />
          </div>
          <div className="text-right text-sm text-white mt-1 font-bold">{Math.round(stamina)}%</div>
        </div>

        <div className="bg-black/40 backdrop-blur-sm rounded-xl p-4 text-center">
          <div className="text-xs text-gray-300 mb-1 font-medium">用时</div>
          <div className="text-2xl font-bold text-white font-mono">{formatTime(timeSeconds)}</div>
        </div>

        <div className="bg-black/40 backdrop-blur-sm rounded-xl p-4 min-w-[150px]">
          <div className="text-xs text-gray-300 mb-1 font-medium">高度</div>
          <div className="text-2xl font-bold text-white">
            {height.toFixed(1)}<span className="text-sm text-gray-400">/{wallHeight.toFixed(1)}m</span>
          </div>
          <div className="h-2 bg-gray-700/50 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-orange-500 transition-all duration-300 rounded-full"
              style={{ width: `${(height / wallHeight) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {selectedLimb && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-orange-500/80 text-white px-4 py-2 rounded-lg text-sm font-medium animate-pulse">
          已选中：{limbNames[selectedLimb as keyof typeof limbNames]}，点击可达岩点移动
        </div>
      )}
    </div>
  )
}

const limbNames = {
  leftHand: '左手',
  rightHand: '右手',
  leftFoot: '左脚',
  rightFoot: '右脚',
}
