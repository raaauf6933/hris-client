import StockAlert from './components/StockAlert'
import PageHeader from '../../components/PageHeader'

interface InventoryItem {
  id: number
  name: string
  stock: number
  minStock: number
}

const mockItems: InventoryItem[] = [
  { id: 1, name: 'Office Chairs', stock: 12, minStock: 10 },
  { id: 2, name: 'Monitor Stands', stock: 3, minStock: 5 },
  { id: 3, name: 'Keyboard', stock: 0, minStock: 8 },
  { id: 4, name: 'Mouse Pads', stock: 25, minStock: 15 },
]

export default function InventoryView() {
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" />
      <div className="space-y-3">
        {mockItems.map((item) => (
          <StockAlert
            key={item.id}
            itemName={item.name}
            currentStock={item.stock}
            minimumStock={item.minStock}
          />
        ))}
      </div>
    </div>
  )
}
