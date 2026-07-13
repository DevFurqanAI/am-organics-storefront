const TRUST_ITEMS = [
  {
    label: 'Cash on Delivery',
    detail: 'Nationwide, no extra charges',
  },
  {
    label: 'Free delivery over Rs. 2,499',
    detail: 'Flat Rs. 250 below that',
  },
  {
    label: '4\u20136 day delivery',
    detail: 'Dispatched within 1 working day',
  },
];

export function ProductTrustStrip() {
  return (
    <ul className="grid grid-cols-1 gap-3 border-y border-ink/10 py-6 sm:grid-cols-3">
      {TRUST_ITEMS.map((item) => (
        <li key={item.label} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
          />
          <div>
            <p className="font-body text-sm text-ink">{item.label}</p>
            <p className="mt-0.5 font-body text-xs text-ink/65">
              {item.detail}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}