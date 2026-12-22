import Collection from './Collection'
import {published} from '@/lib/studio/store'
import {pageMeta} from '@/lib/studio/meta'
type Props={searchParams:Promise<{model?:string}>}
export const dynamic='force-dynamic'
export async function generateMetadata({searchParams}:Props){return pageMeta(await published(),'collection',(await searchParams).model)}
export default async function Page({searchParams}:Props){return <Collection site={await published()} model={(await searchParams).model}/>}
