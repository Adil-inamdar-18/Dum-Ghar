"use client";
import { useOrder } from "../lib/store";
import { catalog } from "../lib/dishes";

export default function AddButton({ id, label = "Add to Cart" }) {
  const qty = useOrder((s) => s.items[id] || 0);
  const add = useOrder((s) => s.add);
  const remove = useOrder((s) => s.remove);
  return (
    <span className="row">
      {qty > 0 && <button type="button" className="btn" aria-label={`${catalog[id].name} ek kam karo`} onClick={() => remove(id)}>−</button>}
      <button type="button" className="btn on" aria-label={`${catalog[id].name} add karo`} onClick={() => add(id)}>
        {label}{qty > 0 ? ` (${qty})` : ""}
      </button>
    </span>
  );
}
