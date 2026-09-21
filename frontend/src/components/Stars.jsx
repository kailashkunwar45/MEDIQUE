// simple 5-star rating component for reviews
export default function Stars({ value = 0, interactive = false, onChange }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className="flex gap-0.5">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(s)}
          className={`text-xl ${
            interactive ? "hover:scale-110 transition-transform cursor-pointer" : "cursor-default"
          } ${s <= Math.round(value) ? "text-amber-400" : "text-muted-foreground/30"}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
