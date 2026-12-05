import Link from "next/link";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap sheet prose">
      <p className="kicker">About</p>
      <h1>A week book for one household.</h1>
      <p>
        Low Watt Week is a log. A person writes down car kilometres, flights, meat meals, and kilowatt-hours. The install
        multiplies each quantity by a factor stored in settings and keeps the result as a whole number of grams of CO2e.
      </p>
      <p>
        At the end of the Monday-to-Sunday window, the book looks for the single largest category. It then writes a plain
        sentence. If flights are largest, the sentence is “One fewer flight.” If the car is largest, the sentence is “A
        transit day.”
      </p>
      <p>
        The book is deliberately small. It is not a corporate inventory, not a life-cycle model of every purchase, and not
        a marketplace. It will not offer a credit, an offset, or a certificate you can buy.
      </p>
      <h2>Who keeps it</h2>
      <p>
        Imran Ahmed
        <br />
        <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
        <br />
        <a href="https://github.com/imranbru99">https://github.com/imranbru99</a>
      </p>
      <p>
        <Link className="btn" href="/features">
          What the book includes
        </Link>
      </p>
    </div>
  );
}
