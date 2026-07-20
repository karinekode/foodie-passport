export const CATEGORIES = [
  { id: 'ramen', label: 'Ramen', emoji: '🍜', color: '#D85A30' },
  { id: 'cafe', label: 'Cafes', emoji: '☕', color: '#0F6E56' },
  { id: 'japanese', label: 'Japanese', emoji: '🍣', color: '#534AB7' },
  { id: 'korean', label: 'Korean', emoji: '🇰🇷', color: '#993556' },
] as const

export function categoryInfo(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}
