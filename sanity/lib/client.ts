import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

const studioUrl = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || '/studio'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  stega: {
    studioUrl,
    enabled: false,
  },
})

export function getDraftClient(token = process.env.SANITY_API_READ_TOKEN) {
  return client.withConfig({
    useCdn: false,
    perspective: 'drafts',
    token,
    stega: {
      enabled: true,
      studioUrl,
    },
  })
}