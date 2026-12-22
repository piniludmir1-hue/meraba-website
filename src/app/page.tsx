import { headers } from 'next/headers'
import Home from './opening/Home'
import { published } from '@/lib/studio/store'
import { domain, pageMeta } from '@/lib/studio/meta'
export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  return pageMeta(await published(), 'home')
}

export default async function Page() {
  const site = await published()
  const { name, email, phone, linkedin } = site.company
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url: domain + '/',
    logo: domain + '/brand/opening/wordmark.png',
    email,
    telephone: phone,
    sameAs: [linkedin],
  }
  return (
    <>
      <script
        type="application/ld+json"
        nonce={(await headers()).get('x-meraba-nonce') || undefined}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }}
      />
      <Home site={site} />
    </>
  )
}
