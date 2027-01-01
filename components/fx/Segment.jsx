import Glide from "./Glide";

// Select ki jagah: phisalta pill jo chalte waqt dabta-phailta hai
export default function Segment({ label, value, options, onChange, disabled }) {
  const i = options.findIndex(([v]) => v === value);
  return (
    <Glide className={`segment ${i % 2 ? "sq-b" : "sq-a"}`} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} disabled={disabled} onClick={() => onChange(v)}>{text}</button>
      ))}
    </Glide>
  );
}