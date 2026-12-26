export interface PublishingStatusOption {
  value: string
  label: string
}

export interface TaxonomyGroup {
  key: string
  label: string
  options: string[]
  selected: string[]
  placeholder?: string
  addLabel?: string
  allowCreate?: boolean
}
