import {GrainOverlay} from '~/components/GrainOverlay';
import {Reveal} from '~/components/Reveal';

// Real customer reviews. The first six were published on the previous
// amorganics.pk site (name + city). The last three are public Instagram
// comments — attributed by first name + "Instagram" rather than full @handle,
// since permission to publish the handles hasn't been confirmed. If that
// permission is obtained later, swap `detail` for the handle.
const REVIEWS = [
  {
    quote:
      'Amazing quality products! Mera pahle bohat hair fall tha leking is oil k use k bad hairfall bhi khatam hogya he or hair bhi silky soft hogae han. Highly recommend to everyone in Pakistan.',
    name: 'Ayesha Khan',
    detail: 'Karachi',
  },
  {
    quote:
      'Fast delivery and authentic organic products. The customer service is excellent and they really care about their customers.',
    name: 'M Ali',
    detail: 'Lahore',
  },
  {
    quote:
      'Best organic oil. Packing bohat pyari he or oil us se bhi zyada pyara he. Isay use kerne se hair bohat soft or mazboot hogae hain. Worth buying.',
    name: 'Fatima Ahmed',
    detail: 'Islamabad',
  },
  {
    quote:
      'Great products and reasonable price according to the quality. I love that they use natural ingredients. My whole family now uses AM Organics oil.',
    name: 'Zainab Malik',
    detail: 'Faisalabad',
  },
  {
    quote:
      'Oil bohat acha he. Ab to main apni friends ko bhi recommend kerti hn k ye oil use kero. Bohat effective he.',
    name: 'Maryam',
    detail: 'Multan',
  },
  {
    quote:
      "Truly organic and effective products. I've noticed a real difference in my hair — shine, silkiness and strength. Highly recommended.",
    name: 'Sana Iqbal',
    detail: 'Rawalpindi',
  },
  {
    quote:
      'Hair oil is amazing — it controls frizz and keeps hair smooth all day 😍 Highly recommend from my side.',
    name: 'Cyma R.',
    detail: 'Instagram',
  },
  {
    quote: 'Wow, I love this product ✨',
    name: 'Indie',
    detail: 'Instagram',
  },
  {
    quote: 'Effective product 😍',
    name: 'Preety',
    detail: 'Instagram',
  },
];

export function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-parchment md:py-28">
      <GrainOverlay className="opacity-[0.13] mix-blend-soft-light" />
      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="font-body text-xs uppercase tracking-[0.25em] text-gold/70">
            Field notes
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
            What customers say
          </h2>
          <p className="mt-4 font-body text-sm leading-relaxed text-parchment/55">
            Real words from customers across Pakistan and on Instagram.
          </p>
        </Reveal>

        <Reveal
          className="mt-14 gap-5 sm:columns-2 lg:columns-3"
          style={{transitionDelay: '120ms'}}
        >
          {REVIEWS.map((review) => (
            <figure
              key={review.quote}
              className="mb-5 break-inside-avoid rounded-sm border border-parchment/10 bg-parchment/[0.03] p-6"
            >
              <span
                aria-hidden="true"
                className="block font-display text-3xl leading-none text-gold/40"
              >
                &ldquo;
              </span>
              <blockquote className="mt-2 font-display text-base italic leading-relaxed text-parchment/85">
                {review.quote}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-sm text-gold"
                >
                  {review.name.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-body text-sm text-parchment">
                    {review.name}
                  </span>
                  <span className="block font-body text-xs uppercase tracking-wider text-gold/60">
                    {review.detail}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
