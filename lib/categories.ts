export const CATEGORIES = [
  { id: 'japanese', label: 'Japanese', emoji: '🍣', color: '#534AB7' },
  { id: 'korean', label: 'Korean', emoji: '🇰🇷', color: '#993556' },
  { id: 'western', label: 'Western', emoji: '🍝', color: '#0F6E56' },
  { id: 'others', label: 'More', emoji: '🍽️', color: '#888780' },
] as const

export function categoryInfo(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}
