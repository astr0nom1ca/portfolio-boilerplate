import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { presentationTool } from 'sanity/presentation';
import { dashboardTool, projectInfoWidget, projectUsersWidget } from '@sanity/dashboard';

import { apiVersion } from './sanity/env';
import { schema } from './sanity/schemaTypes';
import { structure } from './sanity/structure';

const prodUrl = 'https://portfolio-boilerplate.vercel.app';
const devUrl = 'http://localhost:3000';

const previewOrigin =
  process.env.NEXT_PUBLIC_SANITY_PREVIEW_ORIGIN ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? devUrl
    : prodUrl);

export default defineConfig({
  basePath: '/studio',
  projectId: '5ev142c0',
  dataset: 'production',
  schema: {
    types: schema.types,
  },
  plugins: [
    structureTool({ structure }),
    dashboardTool({
      widgets: [
        projectInfoWidget({ layout: { width: 'medium' } }),
        projectUsersWidget({ layout: { width: 'small' } }),
      ],
    }),
    presentationTool({
      previewUrl: {
        origin: previewOrigin,
        previewMode: {
          enable: '/api/draft',
        },
      },
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});