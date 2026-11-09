import { cn } from "@/lib/utils";
import { CarPhoto } from "./cards";

/** Swipeable photo strip on phones; main photo + up to 4 thumbnails on larger screens. */
export function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  if (!photos.length) {
    return (
      <div className="overflow-hidden rounded-2xl">
        <CarPhoto alt={alt} className="aspect-[16/9] sm:aspect-[21/8]" />
      </div>
    );
  }

  const thumbs = photos.slice(1, 5);

  return (
    <>
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:hidden">
        {photos.map((url, i) => (
          <div
            key={url}
            className={cn(
              "shrink-0 snap-center overflow-hidden rounded-2xl",
              photos.length > 1 ? "w-[88%]" : "w-full",
            )}
          >
            <CarPhoto
              url={url}
              alt={`${alt}, photo ${i + 1} of ${photos.length}`}
              sizes="90vw"
              preload={i === 0}
            />
          </div>
        ))}
      </div>

      <div className="hidden h-[22rem] grid-cols-4 grid-rows-2 gap-2 sm:grid lg:h-[26rem]">
        <div
          className={cn(
            "row-span-2 overflow-hidden rounded-2xl",
            thumbs.length ? "col-span-2" : "col-span-4",
          )}
        >
          <CarPhoto
            url={photos[0]}
            alt={alt}
            className="aspect-auto h-full"
            sizes="(min-width: 1024px) 50vw, 100vw"
            preload
          />
        </div>
        {thumbs.map((url, i) => (
          <div
            key={url}
            className={cn(
              "overflow-hidden rounded-xl",
              // Fill the right half whatever the number of thumbnails.
              thumbs.length === 1 && "col-span-2 row-span-2",
              thumbs.length === 2 && "col-span-2",
              thumbs.length === 3 && i === 2 && "col-span-2",
            )}
          >
            <CarPhoto
              url={url}
              alt={`${alt}, photo ${i + 2} of ${photos.length}`}
              className="aspect-auto h-full"
              sizes="25vw"
            />
          </div>
        ))}
      </div>
    </>
  );
}
