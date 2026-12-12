export default function Filters({ value, set, categories, models, colors, sizes, accessories }) {
  const field = (key, label, options) => (
    <label>{label}
      <select className="input" value={value[key]} onChange={(e) => set(key, e.target.value)}>
        <option value="">All</option>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  )
  const same = (list) => list.map((v) => [v, v])

  return (
    <>
      {!accessories && field('cat', 'Series / Category', [['latest', 'Latest iPhones'], ...same(categories)])}
      {field('model', accessories ? 'Item' : 'Model', same(models))}
      {field('price', 'Price Range', accessories
        ? [['0-2000', 'Under ₹2,000'], ['2000-1000000', '₹2,000 and above']]
        : [['0-90000', 'Under ₹90,000'], ['90000-130000', '₹90,000 to ₹1,30,000'], ['130000-10000000', '₹1,30,000 and above']])}
      {field('color', 'Colour', same(colors))}
      {!accessories && field('storage', 'Storage', same(sizes))}
      {!accessories && field('condition', 'Condition', [['New', 'New'], ['Refurbished', 'Refurbished'], ['Used', 'Used']])}
      {field('availability', 'Availability', [['in', 'In Stock Only'], ['out', 'Out of Stock']])}
      {field('discount', 'Offers', [['yes', 'On Discount Only']])}
    </>
  )
}
