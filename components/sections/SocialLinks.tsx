'use client'
import { urlFor } from '@/sanity/lib/image'

export default function BrandBar({ data }: { data: any }) {
  const brands = data?.brandItems;
  if (!Array.isArray(brands) || brands.length === 0) return null;

  return (
    <div className="flex items-center gap-4">
      {brands.map((item: any, index: number) => {
        const hasImage = Boolean(item?.image?.asset || item?.image?._ref);
        const imageUrl = hasImage
          ? urlFor(item.image).width(80).url()
          : null;

        if (!imageUrl) return null;

        return (
          <a
            key={item?._key || index}
            href={item?.url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-transform hover:scale-110"
          >
            <img
              src={imageUrl}
              alt={item?.alt || 'icon'}
              className="h-8 w-8 object-contain"
            />
          </a>
        );
      })}
    </div>
  );
}