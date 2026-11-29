import { concepts } from '../concepts/registry';

export default function ConceptsHome() {
  return (
    <section className="home" aria-labelledby="learn-home-title">
      <div className="home-in">
        <h1 id="learn-home-title">
          Learn one idea <em>at a time</em>
        </h1>
        <p className="lede">
          Each concept starts with a playground for one idea. Move things around until it makes sense, then try the
          exercises that follow.
        </p>
        <ul className="cards">
          {concepts.map((c) => (
            <li key={c.name}>
              {c.page ? (
                <a className="card" href={`#learn/${c.name}`}>
                  <h2>{c.title}</h2>
                  <p>{c.blurb}</p>
                </a>
              ) : (
                <div className="card soon">
                  <h2>{c.title}</h2>
                  <p>{c.blurb}</p>
                  <span className="badge">Coming soon</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
