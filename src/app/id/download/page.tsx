import { DownloadPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('id', 'download')

export default function IndonesianDownload() {
  return <DownloadPage t={copy.id} />
}
