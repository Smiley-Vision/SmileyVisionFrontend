/** "1 ítem", "3 ítems"... */
export function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}

export const itemsLabel = (count: number) => countLabel(count, 'ítem', 'ítems')
export const productsLabel = (count: number) => countLabel(count, 'producto base', 'productos base')

/** Note of the archive dialogs about the items that were archived before. */
export function alreadyArchivedLabel(count: number) {
  return count === 1
    ? 'Otro ítem ya estaba archivado y conservará su motivo.'
    : `Otros ${itemsLabel(count)} ya estaban archivados y conservarán sus motivos.`
}
