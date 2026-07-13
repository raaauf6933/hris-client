interface StockAlertProps {
  itemName: string
  currentStock: number
  minimumStock: number
}

export default function StockAlert({
  itemName,
  currentStock,
  minimumStock,
}: StockAlertProps) {
  const isLow = currentStock <= minimumStock
  const isCritical = currentStock === 0

  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-lg border ${
        isCritical
          ? 'bg-red-50 border-red-200'
          : isLow
          ? 'bg-yellow-50 border-yellow-200'
          : 'bg-green-50 border-green-200'
      }`}
    >
      <span
        className={`w-3 h-3 rounded-full ${
          isCritical
            ? 'bg-red-500'
            : isLow
            ? 'bg-yellow-500'
            : 'bg-green-500'
        }`}
      />
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-800">{itemName}</p>
        <p className="text-xs text-gray-600">
          Stock: {currentStock} {isLow ? `(Min: ${minimumStock})` : ''}
        </p>
      </div>
      {isLow && (
        <span className="text-xs font-medium px-2 py-1 rounded bg-white shadow-sm text-gray-700">
          {isCritical ? 'Out of Stock' : 'Low Stock'}
        </span>
      )}
    </div>
  )
}
