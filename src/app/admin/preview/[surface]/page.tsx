import { notFound } from 'next/navigation'
import { signedIn } from '@/lib/studio/access'
import { edition } from '@/lib/studio/store'
import Home from '@/app/opening/Home'
import Collection from '@/app/collection/Collection'
import Statement from '@/app/accessibility/Statement'
export const dynamic = 'force-dynamic'
export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ surface: string }>
  searchParams: Promise<{ version?: string; model?: string }>
}) {
  if (!(await signedIn())) notFound()
  const state = await edition(),
    site = state.draft ?? state.published
  const { version: requested, model } = await searchParams
  if (requested !== undefined && requested !== String(state.revision)) notFound()
  const marker = <span hidden data-preview-revision={state.revision} />
  switch ((await params).surface) {
    case 'home':
      return (
        <>
          {marker}
          <Home site={site} revision={state.revision} />
        </>
      )
    case 'collection':
      return (
        <>
          {marker}
          <Collection site={site} revision={state.revision} model={model} />
        </>
      )
    case 'accessibility':
      return (
        <>
          {marker}
          <Statement site={site} revision={state.revision} />
        </>
      )
    default:
      notFound()
  }
}
