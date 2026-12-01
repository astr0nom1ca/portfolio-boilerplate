import { validatePreviewUrl } from '@sanity/preview-url-secret'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { client } from '@/sanity/lib/client'

const token = process.env.SANITY_API_READ_TOKEN

export async function GET(request: Request) {
  if (!token) {
    return new Response('Missing SANITY_API_READ_TOKEN', { status: 500 })
  }

  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')

  const { isValid, redirectTo = '/' } = await validatePreviewUrl(
    client.withConfig({ token, useCdn: false }),
    request.url
  )

  if (!isValid) {
    return new Response('Invalid preview secret', { status: 401 })
  }

  const draft = await draftMode()
  await draft.enable()

  if (redirectTo !== '/' || !slug) {
    redirect(redirectTo)
  }

  const cleanSlug = slug.replace(/^\/+/, '')
  if (!cleanSlug || cleanSlug.startsWith('http') || cleanSlug.includes('..')) {
    redirect('/')
  }

  const finalPath = cleanSlug === 'index' || cleanSlug === 'home' ? '/' : `/${cleanSlug}`
  redirect(finalPath)
}