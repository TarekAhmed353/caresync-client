type PageHeroProps = { title: string; description: string; children?: React.ReactNode };

export function PageHero({ title, description, children }: PageHeroProps) {
  return (
    <section className="bg-secondary">
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{description}</p>
        {children}
      </div>
    </section>
  );
}
