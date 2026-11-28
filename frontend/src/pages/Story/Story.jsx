import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from '../../components/Reveal';

export default function Story() {
  return (
    <main className="story-page" id="our-story-page">
      <section className="story-page-hero founder-story-hero">
        <div className="story-hero-copy">
          <div className="eyebrow">
            <span className="story-eyebrow-dot" /> MY JOURNEY
          </div>
          <h1>
            The Story Behind
            <br />
            <em>Naila’s Henna Studio</em>
          </h1>
          <p>
            By Sajila Anees <span aria-hidden="true">|</span> Founder
          </p>
          <div className="story-hero-meta">
            A journey of passion, patience &amp; dreams
          </div>
        </div>
        <Reveal variant="image-curtain" className="story-hero-image">
          <img
            src="/images/henna1.jpeg"
            alt="Traditional henna artistry created with care"
            decoding="async"
          />
          <span>01 — MY BEGINNING</span>
        </Reveal>
      </section>

      <section className="founder-story-section">
        <div className="founder-story-intro">
          <span className="founder-story-kicker">MY JOURNEY · BY SAJILA ANEES</span>
          <h2>
            A passion
            <br />
            <em>that became a journey.</em>
          </h2>
          <p className="founder-story-lead">
            Every big dream has a small beginning. Mine began with a simple love
            for henna.
          </p>
        </div>

        <div
          className="founder-story-facts"
          aria-label="Naila’s Henna Studio at a glance"
        >
          <div>
            <strong>2019</strong>
            <span>Where the journey began</span>
          </div>
          <div>
            <strong>20,000+</strong>
            <span>Customers in our community</span>
          </div>
          <div>
            <strong>India · USA · UK</strong>
            <span>A growing global community</span>
          </div>
        </div>

        <div className="founder-story-layout">
          <article className="founder-story-article">
            <p>
              I’m Sajila Anees, the founder of Naila’s Henna Studio, based in
              Kannur, Kerala.
            </p>
            <p>
              Long before I thought of turning henna into a business, it was
              something I genuinely loved doing. I used to apply mehndi to my
              cousins and friends. What started as a hobby slowly became a
              passion. I loved creating designs, and seeing the happiness a
              little henna could bring to someone.
            </p>
            <p>
              Meanwhile, my educational journey took a different direction. I
              completed my degree and pursued other medical-related courses. But
              even while studying, my love for henna never faded. It was
              something I always found myself coming back to.
            </p>

            <h3>Taking my first step</h3>
            <p>
              In 2019, I decided to take my passion one step further. I started
              selling henna cones, which marked the beginning of my journey as an
              entrepreneur.
            </p>
            <p>
              I started small, with a lot of enthusiasm and plenty of things to
              learn. From understanding henna quality and preparation to
              improving products and connecting with customers, every step became
              a learning experience.
            </p>
            <p>
              What began with selling cones gradually grew into something much
              bigger. I expanded into different henna products and essentials,
              began serving fellow artists and customers, and worked towards
              building a brand that people could trust.
            </p>
            <p>
              Of course, the journey wasn’t always easy. There were challenges,
              uncertainties and countless lessons along the way. But every order,
              every returning customer and every appreciation gave me the
              motivation to keep moving forward.
            </p>
            <p>
              Years of dedication and consistency slowly turned my little
              beginning into Naila’s Henna Studio.
            </p>

            <h3>Growing together</h3>
            <p>
              Today, we serve customers across India and reach henna lovers
              internationally, including the USA and UK. With a growing
              community of more than 20,000 customers, our journey has taken us
              further than I ever imagined.
            </p>
            <p>
              One of my most special milestones was opening my own henna studio
              in Irinavu, Kannur. I have also had opportunities to conduct
              learning sessions, connect with fellow henna artists and
              participate in wonderful henna events.
            </p>
            <p>
              When I look back, I feel grateful for every stage of this journey —
              from applying mehndi to my cousins and friends to building a brand
              of my own.
            </p>
            <p>
              I didn’t have everything figured out when I started. I just had a
              passion, a dream and the courage to take the first step.
            </p>
            <p>
              And today, I’m proud of how far that little beginning has brought
              me.
            </p>
          </article>

          <aside
            className="founder-story-visuals"
            aria-label="A glimpse into Naila’s Henna Studio"
          >
            <Reveal variant="image-curtain" className="founder-story-photo-main">
              <img
                src="/images/story2.jpeg"
                alt="Beautiful detailed henna artwork"
                loading="lazy"
                decoding="async"
              />
              <span className="founder-photo-label">
                A passion turned into art
              </span>
              <span className="founder-photo-index">01 / THE ART</span>
            </Reveal>
            <Reveal variant="fade-up" delay={120} className="founder-story-photo-pair">
              <figure>
                <img
                  src="/images/henna2.jpeg"
                  alt="Intricate mehndi design detail"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Made with patience</figcaption>
              </figure>
              <figure>
                <img
                  src="/images/henna3.jpeg"
                  alt="Henna artistry from the studio"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Shared with love</figcaption>
              </figure>
            </Reveal>
            <div className="founder-story-visual-note">
              <span>✳</span> Rooted in Kannur. Loved everywhere.
            </div>

            <section
              className="founder-story-more"
              aria-label="More from Naila’s Henna Studio"
            >
              <div className="founder-story-more-head">
                <div>
                  <span>A little more to explore</span>
                  <h3>From our studio</h3>
                </div>
                <small>02 — 05</small>
              </div>
              <div className="founder-story-more-grid">
                {[
                  { image: '/images/story5.jpeg', caption: 'The art of henna' },
                  { image: '/images/story1.jpeg', caption: 'Beautiful details' },
                ].map((photo, index) => (
                  <figure key={index}>
                    <img
                      src={photo.image}
                      alt={photo.caption}
                      loading="lazy"
                    />
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
              <div className="founder-story-more-foot">
                Crafted with care · Shared with love
              </div>
            </section>
          </aside>
        </div>

        <div className="founder-story-signoff founder-story-signoff-centered">
          <p>And our journey continues…</p>
          <span>With love,</span>
          <strong>Sajila Anees</strong>
        </div>
      </section>

      <section className="founder-story-continue">
        <span>NAILA’S HENNA STUDIO</span>
        <h2>
          Join Our
          <br />
          <em>Journey</em>
        </h2>
        <Link to="/products" className="button dark story-shop-button">
          Explore our collection <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
