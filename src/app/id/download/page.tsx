import { DownloadPage } from '@/components/InnerPages'
import { JsonLd } from '@/components/JsonLd'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'download')

export default function IndonesianDownload() {
  return (
    <>
      <JsonLd lang="id" page="download" />
      <DownloadPage t={copy.id} />
    </>
  )
}
