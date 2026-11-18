import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'service',
  title: 'Services',
  type: 'document',
  fields: [
    defineField({
      name: 'layout',
      title: 'Slide Style',
      type: 'string',
      options: {
        list: [
          { title: 'Standard Card (Image + Text)', value: 'standard' },
          { title: 'Full-Bleed Image Slide', value: 'imageOnly' },
        ],
        layout: 'radio',
      },
      initialValue: 'standard',
    }),
    defineField({
      name: 'serviceName',
      title: 'Slide / Service Name',
      description: 'Displayed on Standard Cards. Used as an internal label only on Full-Bleed Image Slides.',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      hidden: ({ document }) => document?.layout === 'imageOnly',
    }),
    defineField({
      name: 'image',
      title: 'Reference Image',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: {
      title: 'serviceName',
      fileName: 'image.asset.originalFilename',
      layout: 'layout',
      media: 'image',
    },
    prepare({ title, fileName, layout, media }) {
      const isImageOnly = layout === 'imageOnly'
      return {
        // Uses your custom name first; falls back to the image filename if left blank
        title: title || fileName || (isImageOnly ? 'Untitled Image Slide' : 'Untitled Service'),
        subtitle: isImageOnly ? 'Full-Bleed Image Slide' : 'Standard Card',
        media,
      }
    },
  },
})

// The PageBuilder section wrapper (no reference to any specific slide!)
export const servicesSection = defineType({
  name: 'servicesSection',
  title: 'Services Section',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Section Heading',
      type: 'string',
      initialValue: 'Services',
    }),
  ],
  preview: {
    select: { title: 'title' },
    prepare({ title }) {
      return {
        title: title || 'Services Section',
        subtitle: 'Displays all published Services slides',
      }
    },
  },
})

