import type { Metadata } from 'next'
import { type Site, type Surface, modelCard, picture } from './schema'
import { live } from './store'
import { designTitle } from '@/app/collection/design'

export const domain = 'https://meraba.co'
export function pageMeta(s: Site, page: Surface, id?: string): Metadata {
  const item = page === 'collection' ? s.models.find((m) => m.visible && m.id === id) : undefined
  const title = item
    ? designTitle(item) + ' — MERABA'
    : page === 'home'
      ? s.seo.homeTitle
      : page === 'collection'
        ? s.seo.collectionTitle
        : s.seo.accessTitle
  const description = item
    ? item.alt
    : page === 'home'
      ? s.seo.homeDescription
      : page === 'collection'
        ? s.seo.collectionDescription
        : s.seo.accessDescription
  const path = page === 'home' ? '/' : '/' + page
  const canonical = domain + path
  const url = canonical + (item ? '?model=' + item.id : '')
  const first = s.models.find((m) => m.visible)!
  const asset = item
    ? modelCard(item, 'preview')
    : page === 'collection' && !s.images.collectionOG
      ? modelCard(first, 'preview')
      : picture(s, page === 'home' ? 'homeOG' : page === 'collection' ? 'collectionOG' : 'accessOG')
  const images = [
    { url: domain + asset, width: 1200, height: 630, alt: item ? item.name + ' · ' + item.alt : title },
  ]
  const index = live() && !item
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index, follow: live() },
    openGraph: { title, description, siteName: 'MERABA', type: 'website', url, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
