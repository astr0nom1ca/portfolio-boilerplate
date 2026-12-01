import dynamic from 'next/dynamic';
import { stegaClean } from '@sanity/client/stega';
// 1. IMPORT HERO NORMALLY
// (This ensures it's part of the main bundle for instant LCP)
import Hero from './sections/Hero';

// 2. Keep these dynamic, but add "loading" fallbacks to prevent layout shifts
const About = dynamic(() => import('./sections/About'));
const Projects = dynamic(() => import('./sections/Projects'));
const Skills = dynamic(() => import('./sections/Skills'));
const Services = dynamic(() => import('./sections/Services'));
const Contact = dynamic(() => import('./sections/Contact')); // Heavy form? Load on client only.

const sectionComponents: Record<string, any> = {
  hero: Hero,
  about: About,
  project: Projects,
  skills: Skills,
  servicesSection: Services,
  contact: Contact,
};

// Keys whose values are URLs, IDs, or logic flags that must never contain stega characters
const NON_DISPLAY_KEYS = new Set([
  '_id',
  '_key',
  '_type',
  'ctaLink',
  'link',
  'href',
  'url',
  'slug',
  'layout',
  'formspreeId',
  'whatsappNumber',
  'icon',
]);

function cleanSectionStega<T>(value: T, key?: string): T {
  if (typeof value === 'string') {
    return (key && NON_DISPLAY_KEYS.has(key) ? stegaClean(value) : value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cleanSectionStega(item)) as T;
  }
  if (value && typeof value === 'object') {
    const cleanedObj: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      cleanedObj[k] = cleanSectionStega(v, k);
    }
    return cleanedObj as T;
  }
  return value;
}

export default function SectionDispatcher({ sections }: { sections: any[] }) {
  if (!sections || !Array.isArray(sections)) return null;

  return (
    <>
      {sections.map((rawSection, index) => {
        const section = cleanSectionStega(rawSection);
        const type = section?._type;
        const Component = sectionComponents[type];

        if (!Component) {
          console.warn(`⚠️ No component found for type: ${type}`, section);
          return null;
        }

        // 3. PERFORMANCE HACK:
        // We only want the Hero to be "Eager".
        // For heavy sections like Projects or Contact, we can add a simple
        // loading state so the main thread doesn't choke.
        return <Component key={section._key || section._id || index} data={section} />;
      })}
    </>
  );
}