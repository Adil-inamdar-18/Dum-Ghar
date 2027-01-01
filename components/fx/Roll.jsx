// Ghoomte hue ank (odometer). Screen reader ko seedha asli number milta hai
export default function Roll({ value }) {
  const chars = String(value).split("");
  return (
    <span className="roll">
      <span className="sr">{value}</span>
      <span aria-hidden="true">
        {chars.map((c, i) =>
          /\d/.test(c) ? (
            // daayein se key, taaki 90 -> 120 par ikai apni jagah rahe
            <span key={chars.length - i} className="digit"><span style={{ transform: `translateY(${-c}em)` }}>{"0123456789".split("").map((d) => <i key={d}>{d}</i>)}</span></span>
          ) : (
            <span key={`c${chars.length - i}`}>{c}</span>
          )
        )}
      </span>
    </span>
  );
}