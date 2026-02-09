import { Input, Button, Space } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

export interface SearchFilterProps {
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  loading?: boolean
  disabled?: boolean
  placeholder?: string
  allowClear?: boolean
  size?: 'small' | 'middle' | 'large'
  showSearchButton?: boolean
}

/**
 * SearchFilter Component
 * Reusable search input with optional search button
 */
export function SearchFilter({
  value,
  onChange,
  onSearch,
  loading = false,
  disabled = false,
  placeholder = 'Search...',
  allowClear = true,
  size = 'large',
  showSearchButton = true,
}: SearchFilterProps): React.ReactElement {
  const handlePressEnter = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    const searchValue = (e.target as HTMLInputElement).value
    if (onSearch) {
      onSearch(searchValue)
    }
  }

  const handleSearchClick = (): void => {
    if (onSearch) {
      onSearch(value)
    }
  }

  const handleClear = (): void => {
    onChange('')
    if (onSearch) {
      onSearch('')
    }
  }

  if (showSearchButton) {
    return (
      <Space.Compact className="filter-search-compact">
        <Input
          placeholder={placeholder}
          allowClear={allowClear}
          size={size}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPressEnter={handlePressEnter}
          onClear={handleClear}
          className="filter-search"
          disabled={disabled || loading}
        />
        <Button
          type="primary"
          size={size}
          icon={<SearchOutlined />}
          onClick={handleSearchClick}
          disabled={disabled || loading}
        >
          Search
        </Button>
      </Space.Compact>
    )
  }

  return (
    <Input
      placeholder={placeholder}
      allowClear={allowClear}
      size={size}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onPressEnter={handlePressEnter}
      onClear={handleClear}
      className="filter-search"
      disabled={disabled || loading}
      prefix={<SearchOutlined />}
    />
  )
}












