import type {MetadataRoute} from 'next'
import {live} from '@/lib/studio/store'
export const dynamic='force-dynamic'
export default function sitemap():MetadataRoute.Sitemap{
 return live()?['/','/collection','/accessibility'].map(route=>({url:'https://meraba.co'+route})):[]
}
