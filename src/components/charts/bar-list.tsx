type BarListItem = { label: string; value: number; detail: string };

export function BarList({ title, description, items, empty }: {
  title: string;
  description: string;
  items: BarListItem[];
  empty: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="h-full rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="text-lg">{title}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      {items.every((item) => item.value === 0) ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.label}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className="font-bold">{item.label}</span>
                <span className="text-muted-foreground">{item.detail}</span>
              </div>
              <div className="h-2.5 rounded-full bg-muted">
                <div className="h-full rounded-full bg-chart-1" style={{ width: `${(item.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
