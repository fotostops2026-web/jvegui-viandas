"use client";

const CATEGORIES = ["Todos", "Tartas", "Viandas", "Packs", "Extras"];

interface CategoryFilterProps {
  selected: string;
  onChange: (cat: string) => void;
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-5 py-2 rounded-full text-sm font-semibold border-2 transition-all duration-200
            ${selected === cat
              ? "bg-primary text-cream border-primary"
              : "border-secondary bg-white text-gray-600 hover:border-primary hover:text-primary"
            }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
