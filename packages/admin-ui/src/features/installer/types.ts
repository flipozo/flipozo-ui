export interface InstallerStep {
  id: string | number
  title: string
  description: string
}

export interface InstallerRequirement {
  id: string
  label: string
  detail: string
  status: 'passed' | 'warning' | 'failed'
}

export interface InstallerTask {
  id: string
  label: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  duration?: string
  error?: string
}
