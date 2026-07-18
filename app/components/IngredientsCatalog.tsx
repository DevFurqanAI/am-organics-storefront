import {Link} from 'react-router';

const CATEGORY_COLORS: Record<string, string> = {
  Growth: 'text-sage border-sage/40',
  Nourishment: 'text-gold border-gold/40',
  Scalp: 'text-amber border-amber/40',
  Strength: 'text-sage border-sage/40',
  Cleansing: 'text-amber border-amber/40',
  Shine: 'text-gold border-gold/40',
  Conditioning: 'text-amber border-amber/40',
  Hydration: 'text-sage border-sage/40',
};

const INGREDIENTS = [
  {
    name: 'Almond Oil',
    category: 'Nourishment',
    description:
      'Rich in vitamins E and D, deeply conditions and softens hair while reducing breakage.',
  },
  {
    name: 'Coconut Oil',
    category: 'Nourishment',
    description:
      'Penetrates the hair shaft to reduce protein loss. Seals moisture and prevents breakage.',
  },
  {
    name: 'Castor Oil',
    category: 'Growth',
    description:
      'Thick oil that thickens hair over time. High in ricinoleic acid, which boosts circulation.',
  },
  {
    name: 'Amla (Indian Gooseberry)',
    category: 'Strength',
    description:
      'Strengthens hair roots, adds natural shine, and fights premature greying.',
  },
  {
    name: 'Reetha (Soapnut)',
    category: 'Cleansing',
    description:
      'A natural cleanser that removes buildup without stripping natural oils.',
  },
  {
    name: 'Shikakai',
    category: 'Shine',
    description:
      'Adds shine and smoothness to the hair shaft, reducing frizz naturally.',
  },
  {
    name: 'Jatamansi (Musk Root)',
    category: 'Scalp',
    description:
      'Traditional herb known for its fragrance and scalp-soothing properties.',
  },
  {
    name: 'Tamarind Extract',
    category: 'Conditioning',
    description: 'Controls frizz and adds natural conditioning.',
  },
  {
    name: 'Rosemary',
    category: 'Growth',
    description:
      'Clinically proven to stimulate hair growth comparable to minoxidil. Boosts circulation.',
  },
  {
    name: 'Onion Oil',
    category: 'Growth',
    description:
      'Rich in sulfur, which strengthens hair follicles and significantly reduces hair fall.',
  },
  {
    name: 'Pomegranate Oil',
    category: 'Nourishment',
    description:
      'Loaded with antioxidants that protect hair from damage and add brilliant shine.',
  },
  {
    name: 'Sesame Oil',
    category: 'Scalp',
    description:
      'Antibacterial properties support scalp health and prevent dandruff.',
  },
  {
    name: 'Glycerin',
    category: 'Hydration',
    description: 'Humectant that draws moisture into hair, keeping it hydrated and soft.',
  },
  {
    name: 'Poppy Seeds',
    category: 'Scalp',
    description: 'Soothe an irritated scalp and provide essential minerals for hair health.',
  },
];

export function IngredientsCatalog() {
  return (
    <section className="bg-parchment py-16 text-ink md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-xl">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-amber/80">
            The formulation, in full
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight text-ink md:text-5xl">
            Ingredients
          </h1>
          <p className="mt-5 font-body text-base leading-relaxed text-ink/70">
            Every ingredient is chosen for its proven benefit to hair health.
            Zero fillers, zero chemicals &mdash; just nature working at its best.
          </p>
        </div>

        {/* Specimen card grid */}
        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {INGREDIENTS.map((item, i) => (
            <div key={item.name} className="group bg-parchment p-7 transition-colors hover:bg-ink/[0.02]">
              <div className="flex items-start justify-between gap-3">
                <span className="font-body text-xs tabular-nums text-amber/50">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={`border font-body text-[10px] uppercase tracking-[0.15em] px-2 py-1 ${
                    CATEGORY_COLORS[item.category] ?? 'text-ink/50 border-ink/20'
                  }`}
                >
                  {item.category}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl text-ink">{item.name}</h3>
              <p className="mt-3 font-body text-sm leading-relaxed text-ink/65">
                {item.description}
              </p>
            </div>
          ))}

          {/* Closing card — fills the trailing grid cell (14 items don't divide evenly by 3) */}
          <div className="flex flex-col justify-center bg-ink p-7 text-parchment sm:col-span-2 lg:col-span-1">
            <p className="font-display text-lg leading-snug">
              Fourteen botanicals.
              <br />
              One bottle.
            </p>
            <Link
              to="/collections/all"
              prefetch="intent"
              className="mt-4 inline-flex w-fit items-center gap-2 font-body text-xs uppercase tracking-[0.2em] text-gold transition-colors hover:text-parchment"
            >
              Shop the oil &rarr;
            </Link>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 flex flex-col items-start gap-6 border-t border-ink/10 pt-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl text-ink">
              All 14 ingredients in one powerful bottle.
            </p>
            <p className="mt-1 font-body text-sm text-ink/60">
              Ready to experience nature&rsquo;s best?
            </p>
          </div>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="inline-flex flex-shrink-0 items-center gap-2 bg-gold px-7 py-3.5 font-body text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-parchment"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </section>
  );
}
