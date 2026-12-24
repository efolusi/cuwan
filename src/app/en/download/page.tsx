import { DownloadPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'download')

export default function EnglishDownload() {
  return (
    <>
      <JsonLd lang="en" page="download" />
      <DownloadPage t={copy.en} />
    </>
  )
}
