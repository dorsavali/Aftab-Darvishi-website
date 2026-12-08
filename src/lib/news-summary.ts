export function newsSummary(body: string | null | undefined): string {
  const characters = Array.from((body || '').trim().replace(/\s+/g, ' '))
  if (characters.length <= 150) return characters.join('')
  return `${characters.slice(0, 150).join('').trimEnd()}…`
}
