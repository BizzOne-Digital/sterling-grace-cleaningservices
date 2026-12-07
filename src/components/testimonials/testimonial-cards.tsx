import { Quote, Star } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/animations/reveal";
import type { PublicTestimonial } from "@/types";

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={n <= rating ? "h-4 w-4 fill-gold text-gold" : "h-4 w-4 text-line"} aria-hidden />
      ))}
    </span>
  );
}

export function TestimonialCards({ items }: { items: PublicTestimonial[] }) {
  return (
    <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => (
        <StaggerItem key={t.id} className="h-full">
          <figure className="flex h-full flex-col rounded-[20px] border border-line bg-ivory p-7 shadow-soft">
            <Quote className="h-8 w-8 text-leaf" aria-hidden />
            <blockquote className="mt-4 flex-1 leading-relaxed text-ink/90">{t.review}</blockquote>
            <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
              <span>
                <span className="block font-heading font-bold text-forest">{t.customerName}</span>
                {t.service && <span className="text-sm text-muted">{t.service}</span>}
              </span>
              <Stars rating={t.rating} />
            </figcaption>
          </figure>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
