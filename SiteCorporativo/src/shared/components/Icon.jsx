import React from 'react'
import {
  Briefcase,
  ChartColumn,
  Clock,
  Files,
  FolderOpen,
  FolderTree,
  House,
  LayoutGrid,
  Leaf,
  Lightbulb,
  ScanLine,
  ScanText,
  Search,
  SearchX,
  Sparkles,
  Tags,
  Upload,
  User,
  Users,
  Wallet,
} from 'lucide-react'

const ICONS = {
  briefcase: Briefcase,
  'chart-column': ChartColumn,
  clock: Clock,
  files: Files,
  'folder-open': FolderOpen,
  'folder-tree': FolderTree,
  house: House,
  'layout-grid': LayoutGrid,
  leaf: Leaf,
  lightbulb: Lightbulb,
  'scan-line': ScanLine,
  'scan-text': ScanText,
  search: Search,
  'search-x': SearchX,
  sparkles: Sparkles,
  tags: Tags,
  upload: Upload,
  user: User,
  users: Users,
  wallet: Wallet,
}

// Ícone reutilizável a partir de um nome definido nos dados.
export default function Icon({ name, size = 22, strokeWidth = 1.75 }) {
  const Component = ICONS[name] || Sparkles
  return <Component size={size} strokeWidth={strokeWidth} aria-hidden="true" />
}
