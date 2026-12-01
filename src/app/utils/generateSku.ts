export const generateSKU = (title: string, categoryName: string): string => {
  const titleCode = title
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, 3)
    .toUpperCase()

  const categoryCode = categoryName
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, 3)
    .toUpperCase()

  const uniqueCode =
    Date.now().toString().slice(-5) + Math.floor(Math.random() * 90 + 10)

  return `${categoryCode}-${titleCode}-${uniqueCode}`
}
