"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ThreeBackground = dynamic(
  () => import("../components/ThreeBackground"),
  { ssr: false }
);

const timeline = [
  {
    year: "2019",
    title: "Studio founded",
    text: "Luma opens with a single idea: fewer, better objects for everyday rooms.",
  },
  {
    year: "2021",
    title: "First collection",
    text: "The debut edit pairs solid oak with soft woven textiles.",
  },
  {
    year: "2023",
    title: "Studio growth",
    text: "A small team of designers and makers joins the practice.",
  },
  {
    year: "2026",
    title: "Today",
    text: "Over twelve thousand homes furnished — still designing slowly.",
  },
];

const principles = [
  {
    index: "01",
    title: "Honest materials",
    text: "Solid woods, soft textiles, and low-impact finishes chosen to age gracefully.",
  },
  {
    index: "02",
    title: "Quiet durability",
    text: "Every joint and edge is considered, so each piece stands up to daily life.",
  },
  {
    index: "03",
    title: "Made to live with",
    text: "Timeless proportions and restrained palettes that stay relevant for years.",
  },
];

export default function About() {
  const pageRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".about-kicker", { y: 14, duration: 0.5 })
        .from(".about-statement", { y: 44, duration: 0.9 }, "-=0.25")
        .from(".about-foot", { y: 20, duration: 0.6 }, "-=0.55");

      [".aboutManifestoCopy", ".aboutTimelineList", ".aboutPrincipleList"].forEach(
        (selector) => {
          gsap.from(selector, {
            scrollTrigger: {
              trigger: selector,
              start: "top 88%",
              once: true,
            },
            y: 28,
            duration: 0.7,
            ease: "power3.out",
          });
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={pageRef} className="aboutPage">
      <header className="aboutMasthead">
        <ThreeBackground variant="studio" className="threeBackgroundBlock" />
        <div className="mastheadWash mastheadWashAbout" aria-hidden="true" />

        <div className="aboutInner">
          <p className="aboutKicker about-kicker">
            The studio <span>·</span> Est. 2019
          </p>

          <h1 className="aboutStatement about-statement">
            Fewer,
            <br />
            better
            <br />
            <span>objects.</span>
          </h1>

          <div className="aboutMastheadFoot about-foot">
            <p>
              Luma designs modern, timeless pieces that bring calm and elegance
              into everyday spaces.
            </p>
            <div className="aboutBased">
              <span>Based in</span>
              <strong>Studio 04, Copenhagen</strong>
            </div>
          </div>
        </div>
      </header>

      <section className="aboutManifesto">
        <div className="aboutInner aboutSectionGrid">
          <p className="aboutLabel">Manifesto</p>

          <div className="aboutManifestoCopy">
            <p className="aboutBig">
              We believe the objects around us shape how a day feels. So we
              design slowly — sketching, prototyping, and refining until a piece
              feels inevitable rather than decorated.
            </p>
            <p>
              Every Luma product starts with material honesty: solid woods, soft
              textiles, and finishes that wear in rather than wear out. The
              result is a collection that stays quiet in the best way, letting
              your space and your routines take the lead.
            </p>
          </div>
        </div>
      </section>

      <section className="aboutTimeline">
        <div className="aboutInner aboutSectionGrid">
          <p className="aboutLabel">Timeline</p>

          <ol className="aboutTimelineList">
            {timeline.map((item) => (
              <li key={item.year}>
                <span className="aboutYear">{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="aboutPrinciples">
        <div className="aboutInner">
          <p className="aboutLabel">Principles</p>

          <div className="aboutPrincipleList">
            {principles.map((item) => (
              <article key={item.title} className="aboutPrinciple">
                <span className="aboutPrincipleIndex">{item.index}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="aboutCta">
        <div className="aboutInner aboutCtaInner">
          <h2>Live with less, but better.</h2>
          <Link href="/Product" className="aboutCtaBtn">
            Explore the collection
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
