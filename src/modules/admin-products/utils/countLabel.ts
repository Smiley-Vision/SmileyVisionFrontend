/** "1 ítem", "3 ítems"... */
export function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}

export const itemsLabel = (count: number) => countLabel(count, 'ítem', 'ítems')
