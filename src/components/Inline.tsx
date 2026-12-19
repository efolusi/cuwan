import { Fragment } from 'react'

/**
 * One line of a command or of inline code, each word on one line of its box. A hyphen is a place
 * where a browser may break a line, which would cut `--dry-run` in two; a word that cannot break
 * is taken out of that rule. The spaces stay plain text, so copying the text copies the command
 * as typed.
 */
export function Words({ line }: { line: string }) {
  return line.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? ' ' : null}
      <span className="cw-word">{word}</span>
    </Fragment>
  ))
}

/** Text with `backticks` rendered as inline code. A backtick is never left in the page. */
export function Inline({ text }: { text: string }) {
  const parts = text.split('`')
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="cw-code-inline">
            <Words line={part} />
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
