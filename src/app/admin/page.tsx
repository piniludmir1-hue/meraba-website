import { redirect } from 'next/navigation'
import { signedIn } from '@/lib/studio/access'
import Studio from './Studio'
export const dynamic = 'force-dynamic'
export default async function Admin() {
  if (!(await signedIn())) redirect('/admin-login')
  return <Studio />
}
