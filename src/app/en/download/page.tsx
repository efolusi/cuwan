import { DownloadPage } from '@/components/InnerPages'
import { copy } from '@/lib/copy'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata('en', 'download')

export default function EnglishDownload() {
  return <DownloadPage t={copy.en} />
}
