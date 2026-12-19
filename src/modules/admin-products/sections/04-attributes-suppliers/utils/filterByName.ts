/** Lowercase, accent-free and trimmed, so "Plástico" matches a search for "plast". */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/** Items whose name contains the query, ignoring case and accents. An empty query keeps all. */
export function filterByName<T extends { name: string }>(items: T[], query: string): T[] {
  const needle = normalizeSearchText(query)
  if (!needle) return items

  return items.filter((item) => normalizeSearchText(item.name).includes(needle))
}
