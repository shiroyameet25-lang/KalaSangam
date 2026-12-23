export function ProductSpecifications({ product }) {
  const rows = [
    { label: 'Material', value: product.material },
    { label: 'Craft Technique', value: product.craftTechnique },
    { label: 'Dimensions', value: product.dimensions },
    { label: 'Weight', value: product.weight },
    { label: 'Craft Type', value: product.craftType },
    { label: 'Category', value: product.category },
    { label: 'Production', value: 'Handmade' },
  ];

  return (
    <section
      aria-labelledby="specs-heading"
      className="rounded-[24px] border border-[#E8E0D4] bg-white p-5 shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] sm:p-7"
    >
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
          Product Details
        </p>
        <h2
          id="specs-heading"
          className="mt-1 font-display text-2xl font-medium text-[#1E1A16]"
        >
          Specifications
        </h2>
      </div>

      <dl className="divide-y divide-[#F2ECE1]">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A6F62] sm:text-[13px] sm:normal-case sm:tracking-normal sm:font-medium">
              {row.label}
            </dt>
            <dd className="text-[15px] font-semibold text-[#1E1A16] sm:text-right">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
