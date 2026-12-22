import type {MetadataRoute} from 'next'
import {live} from '@/lib/studio/store'
export const dynamic='force-dynamic'
export default function robots():MetadataRoute.Robots{
 return live()?{rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/','/desktop-trial','/opening/review']},sitemap:'https://meraba.co/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}}
}
