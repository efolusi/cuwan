/**
 * The Cuwan mark: the shape of `public/cuwan.svg` in the efolusi/efolusi repository, the file every Efolusi
 * surface uses, in the colours of the product (LOGO below).
 */
export const MARK_PATH =
  'M12 36.5C12 28.22 18.72 21.5 27 21.5L37 21.5C45.28 21.5 52 28.22 52 36.5L52 43.5C52 49.58 47.08 54.5 41 54.5L23 54.5C16.92 54.5 12 49.58 12 43.5L12 36.5ZM16 38L16 41C16 45.42 19.58 49 24 49L40 49C44.42 49 48 45.42 48 41L48 38C48 33.58 44.42 30 40 30L24 30C19.58 30 16 33.58 16 38ZM30.5 17L33.5 17L33.5 23L30.5 23L30.5 17ZM36.5 14C36.5 16.49 34.49 18.5 32 18.5C29.51 18.5 27.5 16.49 27.5 14C27.5 11.51 29.51 9.5 32 9.5C34.49 9.5 36.5 11.51 36.5 14ZM6 36C6 34.07 7.57 32.5 9.5 32.5L10.5 32.5C11.05 32.5 11.5 32.95 11.5 33.5L11.5 45.5C11.5 46.05 11.05 46.5 10.5 46.5L9.5 46.5C7.57 46.5 6 44.93 6 43L6 36ZM58 36L58 43C58 44.93 56.43 46.5 54.5 46.5L53.5 46.5C52.95 46.5 52.5 46.05 52.5 45.5L52.5 33.5C52.5 32.95 52.95 32.5 53.5 32.5L54.5 32.5C56.43 32.5 58 34.07 58 36ZM20.25 40.5C20.25 37.88 22.38 35.75 25 35.75C27.62 35.75 29.75 37.88 29.75 40.5C29.75 41.19 29.19 41.75 28.5 41.75C27.81 41.75 27.25 41.19 27.25 40.5C27.25 39.26 26.24 38.25 25 38.25C23.76 38.25 22.75 39.26 22.75 40.5C22.75 41.19 22.19 41.75 21.5 41.75C20.81 41.75 20.25 41.19 20.25 40.5ZM34.25 40.5C34.25 37.88 36.38 35.75 39 35.75C41.62 35.75 43.75 37.88 43.75 40.5C43.75 41.19 43.19 41.75 42.5 41.75C41.81 41.75 41.25 41.19 41.25 40.5C41.25 39.26 40.24 38.25 39 38.25C37.76 38.25 36.75 39.26 36.75 40.5C36.75 41.19 36.19 41.75 35.5 41.75C34.81 41.75 34.25 41.19 34.25 40.5Z'

/**
 * The colours of the Cuwan mark (notes plan "Product logo colours", 2026-12-23): soft green. They are the brand's own
 * values, not Meridian tokens; globals.css holds them as --logo-* and switches them with the theme.
 */
export const LOGO = {
  mark: { light: '#2D753D', dark: '#8FCB9A' },
  box: { light: '#CFE6D2', dark: '#A9D6B2' },
  ink: { light: '#1F5A2D', dark: '#173D20' },
} as const

/** The box form: a tile with corners of 24 % of its side and the mark at 70 % of it. */
export const BOX = { radius: 64 * 0.24, inset: (64 * 0.3) / 2, scale: 0.7 } as const

/**
 * The Cuwan mark. `boxed` draws it in its tile (the header, the tab icon, the share picture); without the box it
 * stands alone (the footer, the docs, inside text). Its colours come from globals.css (.mark-plain, .mark-boxed).
 */
export function BrandMark({ size = 28, boxed = false }: { size?: number; boxed?: boolean }) {
  if (!boxed) {
    return (
      <svg className="mark-plain" width={size} height={size} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
        <path d={MARK_PATH} />
      </svg>
    )
  }
  return (
    <svg className="mark-boxed" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx={BOX.radius} />
      <path d={MARK_PATH} transform={`translate(${BOX.inset} ${BOX.inset}) scale(${BOX.scale})`} />
    </svg>
  )
}
