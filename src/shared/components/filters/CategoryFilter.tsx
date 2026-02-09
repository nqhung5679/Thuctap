import { Select } from 'antd'
import { AppstoreOutlined } from '@ant-design/icons'
import type { Category } from '@/features/roadmap/types'

const { Option } = Select

export interface CategoryFilterProps {
  categories: Category[]
  value: string | number
  onChange: (value: string | number) => void
  loading?: boolean
  disabled?: boolean
  placeholder?: string
  allowClear?: boolean
  size?: 'small' | 'middle' | 'large'
}

/**
 * CategoryFilter Component
 * Reusable category filter dropdown
 */
export function CategoryFilter({
  categories,
  value,
  onChange,
  loading = false,
  disabled = false,
  placeholder = 'Category',
  allowClear = true,
  size = 'large',
}: CategoryFilterProps): React.ReactElement {
  const handleChange = (selectedValue: string | undefined): void => {
    if (!selectedValue || selectedValue === 'All') {
      onChange('All')
      return
    }
    const category = categories.find((cat) => cat.name === selectedValue)
    if (category) {
      onChange(category.id)
    } else {
      onChange('All')
    }
  }

  const displayValue = value === 'All' 
    ? undefined 
    : categories.find((cat) => cat.id === value)?.name

  return (
    <Select
      placeholder={placeholder}
      className="filter-select"
      value={displayValue}
      onChange={handleChange}
      suffixIcon={<AppstoreOutlined />}
      size={size}
      allowClear={allowClear}
      disabled={disabled || loading}
      loading={loading}
      onClear={() => onChange('All')}
    >
      {categories.map((cat) => (
        <Option key={cat.id} value={cat.name}>
          {cat.name}
        </Option>
      ))}
    </Select>
  )
}












