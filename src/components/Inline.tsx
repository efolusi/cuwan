import { Fragment } from 'react'

/**
 * One word that does not break, or an address that breaks only after a slash (`https://` stays whole),
 * so a long address can wrap in a narrow box without a word being cut.
 */
function Word({ word }: { word: string }) {
  if (!word.includes('://')) return <span className="cw-word">{word}</span>
  return word.split(/(?<=\/)(?=[^/])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? <wbr /> : null}
      <span className="cw-word">{part}</span>
    </Fragment>
  ))
}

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
      <Word word={word} />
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
