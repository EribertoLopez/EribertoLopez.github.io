/** Keeps hyphenated words ("10-agent", "multi-agent") from breaking at the hyphen in display titles. */
export default function KeepHyphens({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          {i > 0 ? ' ' : null}
          {w.includes('-') ? <span className="whitespace-nowrap">{w}</span> : w}
        </span>
      ))}
    </>
  )
}
