import Statement from './Statement'
import {published} from '@/lib/studio/store'
import {pageMeta} from '@/lib/studio/meta'
export const dynamic='force-dynamic'
export async function generateMetadata(){return pageMeta(await published(),'accessibility')}
export default async function Page(){return <Statement site={await published()}/>}
