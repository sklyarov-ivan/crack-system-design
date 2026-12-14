export function Tradeoffs({ tradeoff, caption }: { tradeoff: string; caption: string }) {
  return (
    <section aria-label="Tradeoffs">
      <p>{tradeoff}</p>
      <p>{caption}</p>
    </section>
  )
}
