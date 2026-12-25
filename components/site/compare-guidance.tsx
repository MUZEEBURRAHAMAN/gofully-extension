/** "Which one should you choose" and common questions, for the comparison pages. */
export function CompareGuidance({ them, pickThem, pickUs, faqs }: {
  them: string;
  pickThem: string[];
  pickUs: string[];
  faqs: { q: string; a: string }[];
}) {
  return (
    <>
      <div className="gf-sec">
        <div className="gf-sec-head">
          <h2>Which should you choose?</h2>
        </div>
        <div className="gf-feature-grid">
          {[{ name: them, points: pickThem }, { name: "GoFully", points: pickUs }].map((col) => (
            <div className="gf-feature" key={col.name}>
              <h3>Choose {col.name} if</h3>
              <ul className="gf-list">
                {col.points.map((p) => <li key={p} className="gf-small">{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="gf-sec gf-sec--sunken">
        <div className="gf-sec-head">
          <h2>Common questions</h2>
        </div>
        <div className="gf-feature-grid">
          {faqs.map((f) => (
            <div className="gf-feature" key={f.q}>
              <h3>{f.q}</h3>
              <p className="gf-small">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
