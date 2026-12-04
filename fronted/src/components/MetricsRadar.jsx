import { useState } from 'react'
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts'
import { ChartBarIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline'

export default function MetricsRadar({ 
  data,
  categories = ['current', 'target', 'minimum'],
  title = 'Анализ метрик'
}) {
  const [activeCategories, setActiveCategories] = useState(categories)
  const [selectedMetric, setSelectedMetric] = useState(null)

  const defaultData = [
    { 
      metric: 'Инновационность', 
      current: 85, 
      target: 90,
      minimum: 70,
      description: 'Уровень новизны идеи'
    },
    { 
      metric: 'Выполнимость', 
      current: 70, 
      target: 80,
      minimum: 60,
      description: 'Возможность реализации'
    },
    { 
      metric: 'Влияние', 
      current: 90, 
      target: 95,
      minimum: 75,
      description: 'Потенциальное воздействие'
    },
    { 
      metric: 'Масштабируемость', 
      current: 75, 
      target: 85,
      minimum: 65,
      description: 'Возможность роста'
    },
    { 
      metric: 'Уникальность', 
      current: 80, 
      target: 90,
      minimum: 70,
      description: 'Отличие от конкурентов'
    },
    { 
      metric: 'Рентабельность', 
      current: 65, 
      target: 75,
      minimum: 50,
      description: 'Финансовая эффективность'
    }
  ]

  const chartData = data || defaultData

  const categoryConfig = {
    current: { 
      name: 'Текущее', 
      color: '#6366f1',
      fillOpacity: 0.5 
    },
    target: { 
      name: 'Целевое', 
      color: '#10b981',
      fillOpacity: 0.3 
    },
    minimum: { 
      name: 'Минимум', 
      color: '#ef4444',
      fillOpacity: 0.2 
    }
  }

  const toggleCategory = (category) => {
    if (activeCategories.includes(category)) {
      setActiveCategories(activeCategories.filter(c => c !== category))
    } else {
      setActiveCategories([...activeCategories, category])
    }
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const metric = payload[0].payload
      
      return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-w-xs">
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
            {metric.metric}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
            {metric.description}
          </p>
          <div className="space-y-1">
            {payload.map((entry, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-xs" style={{ color: entry.color }}>
                  {categoryConfig[entry.dataKey]?.name || entry.dataKey}:
                </span>
                <span className="text-xs font-bold" style={{ color: entry.color }}>
                  {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ChartBarIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-400" />
          {Object.keys(categoryConfig).map(category => (
            <button
              key={category}
              onClick={() => toggleCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeCategories.includes(category)
                  ? 'text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
              }`}
              style={{
                backgroundColor: activeCategories.includes(category) 
                  ? categoryConfig[category].color 
                  : undefined
              }}
            >
              {categoryConfig[category].name}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={chartData}>
          <PolarGrid 
            stroke="#e5e7eb"
            className="dark:stroke-gray-700"
          />
          <PolarAngleAxis 
            dataKey="metric"
            tick={{ 
              fill: '#6b7280',
              fontSize: 12,
              fontWeight: 500
            }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 10 }}
            tickCount={6}
          />
          
          {activeCategories.map(category => (
            <Radar
              key={category}
              name={categoryConfig[category].name}
              dataKey={category}
              stroke={categoryConfig[category].color}
              fill={categoryConfig[category].color}
              fillOpacity={categoryConfig[category].fillOpacity}
              strokeWidth={2}
            />
          ))}
          
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>

      {/* Metrics List */}
      <div className="mt-6 space-y-2">
        {chartData.map((item, index) => {
          const isSelected = selectedMetric === index
          const progress = (item.current / item.target) * 100

          return (
            <div
              key={index}
              onClick={() => setSelectedMetric(isSelected ? null : index)}
              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-transparent bg-gray-50 dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item.metric}
                    </span>
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {item.current}% / {item.target}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {isSelected && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                    {item.description}
                  </p>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                      <div className="text-gray-500 dark:text-gray-400 mb-1">Минимум</div>
                      <div className="font-bold text-red-600">{item.minimum}%</div>
                    </div>
                    <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                      <div className="text-gray-500 dark:text-gray-400 mb-1">Текущее</div>
                      <div className="font-bold text-indigo-600">{item.current}%</div>
                    </div>
                    <div className="text-center p-2 bg-white dark:bg-gray-800 rounded">
                      <div className="text-gray-500 dark:text-gray-400 mb-1">Цель</div>
                      <div className="font-bold text-green-600">{item.target}%</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}