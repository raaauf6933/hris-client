# 🏗 Project Structure Blueprint — HRIS Client

> **React + TypeScript + Tailwind CSS v4**  
> Architecture: Atomic UI Kit + Module-Based Views

```
src/
│
├── components/                         # 1. THE PRIMITIVE UI KIT (Atomic / Reusable)
│   │                                   #    Generic, framework-agnostic, reusable across modules
│   ├── Button/
│   │   ├── Button.tsx                  #    Button component (variants: primary, secondary, danger)
│   │   └── index.ts                    #    Re-export: export { default } from './Button'
│   │
│   ├── TextField/
│   │   ├── TextField.tsx               #    Input field with label & error state
│   │   └── index.ts
│   │
│   └── Table/
│       ├── Table.tsx                   #    Generic typed table (columns, data, loading, empty)
│       └── index.ts
│
├── views/                              # 2. THE MODULE-BASED BUSINESS LOGIC
│   │                                   #    Each module = self-contained feature
│   │
│   ├── employee/                       # Employee Module
│   │   ├── components/                 # Local components used ONLY in Employee view
│   │   │   ├── EmployeeRow.tsx         #     Row component with actions
│   │   │   └── SalaryModal.tsx         #     Modal for updating salary
│   │   ├── hooks/                      # Local state/fetching hooks for Employee
│   │   │   └── useEmployeeData.ts      #     Data fetching & mutation logic
│   │   └── index.tsx                   # Main view entry point (the controller/container)
│   │
│   └── inventory/                      # Inventory Module
│       ├── components/
│       │   └── StockAlert.tsx          # Stock status indicator component
│       └── index.tsx                   # Main view entry point
│
├── App.tsx                             # Main App wrapper (Navigation, View routing)
└── main.tsx                            # React entry point (createRoot)
```

---

## Architecture Principles

### 1. `components/` — The Primitive UI Kit
- **Pure, reusable, module-agnostic** components
- No business logic — only UI presentation & interaction
- Each component has its own folder with:
  - `ComponentName.tsx` — the component implementation
  - `index.ts` — barrel export (for clean imports)
- Examples: `Button`, `TextField`, `Table`, `Modal`, `Badge`, `Dropdown`

### 2. `views/` — The Module-Based Business Logic
- Each folder = a **self-contained business domain/feature**
- **`components/`** — View-specific components NOT meant for reuse elsewhere
- **`hooks/`** — Custom hooks for state management, data fetching, form logic
- **`index.ts(x)`** — The container/controller that wires everything together
- Modules can import from `components/` (the UI kit) but NOT from other modules

### 3. Why This Structure?
| Principle | Benefit |
|---|---|
| **Separation of concerns** | UI kit stays pure; business logic stays modular |
| **Tree-shakeable modules** | Easy to lazy-load or code-split by view |
| **Scalability** | Add new modules without touching existing code |
| **Testability** | UI kit components & hooks can be tested in isolation |
| **Developer experience** | Clear ownership — each module is a "mini-app" |

---

## Import Convention
```tsx
// From UI kit
import Button from '../../components/Button'
import Table from '../../components/Table'

// From same module
import EmployeeRow from '../components/EmployeeRow'
import { useEmployeeData } from '../hooks/useEmployeeData'
```

---

## Tech Stack
- **Vite** — Build tool
- **React 19 + TypeScript** — UI framework
- **Tailwind CSS v4** — Utility-first styling (via `@tailwindcss/vite` plugin)
