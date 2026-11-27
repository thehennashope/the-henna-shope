import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../../context/StoreContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Reveal from '../../components/Reveal';

export default function Home() {
  const navigate = useNavigate();
  const { customCategories, loading, error, refreshProducts } = useStore();

  const bookMehndiArtist = () => {
    const phone = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

    if (!phone || phone.includes('XXXXXXXXXX')) {
      Swal.fire({
        title: 'WhatsApp number not configured',
        text: 'Please contact the store owner to configure VITE_WHATSAPP_NUMBER.',
        icon: 'info',
        confirmButtonColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
      });
      return;
    }

    const message =
      'Hello! I would like to book a mehndi artist through The Henna Shope. Please share your availability, packages, and pricing.';

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const categoryImages = [
    '/images/cat1.jpeg',
    'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1400&q=85',
    '/images/cat2.jpeg',
  ];

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span />
            ROOTED IN NATURE, MADE WITH LOVE
          </div>

          <h1>
            A space
            <br />
            <em>for </em> everything
            <br />
            beautiful.
          </h1>

          <p>
            Celebrate your moments with the timeless art of henna. Thoughtfully
            crafted, naturally beautiful, and made for your hands.
          </p>

          <div className="hero-actions">
            <Link to="/products" className="button dark explore-btn">
              Explore the collection
              <ArrowRight size={17} />
            </Link>
            <Link to="/story" className="text-link">
              Our story
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="hero-proof">
            <div className="proof-avatars">
              <i>✿</i>
              <i>❋</i>
              <i>✾</i>
            </div>
            <span>
              Loved by <b>25,000+</b> henna enthusiasts
            </span>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <Reveal variant="fade-in" as="section" className="trust-strip">
        <div>
          <Leaf />
          <span>Plant-powered ingredients</span>
        </div>
        <div>
          <Sparkles />
          <span>Freshly made with care</span>
        </div>
        <div>
          <ShieldCheck />
          <span>Quality you can trust</span>
        </div>
        <div>
          <Package />
          <span>Packed with love</span>
        </div>
      </Reveal>

      {/* COLLECTION */}
      <section className="section collection" id="collection">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A LITTLE SOMETHING FOR YOU</div>
            <h2>
              Made for your <em>moments.</em>
            </h2>
          </div>

          <Link to="/products" className="text-link">
            Shop the collection
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading collection..." />
        ) : error ? (
          <EmptyState
            title="Unable to load collection"
            description={error}
            action={
              <button
                type="button"
                className="button outline"
                onClick={refreshProducts}
              >
                Try again
              </button>
            }
          />
        ) : customCategories.length === 0 ? (
          <p className="empty">No categories available yet.</p>
        ) : (
          <>
            <div className="home-category-grid">
              {customCategories.slice(0, 3).map((item, index) => (
                <button
                  type="button"
                  className={`home-category-card home-category-card-${index + 1}`}
                  key={item}
                  onClick={() => navigate('/products', { state: { category: item } })}
                  style={{
                    backgroundImage: `linear-gradient(0deg, rgba(16, 34, 25, .72), rgba(16, 34, 25, .02) 72%), url("${categoryImages[index] || categoryImages[0]}")`,
                  }}
                >
                  <span className="home-category-kicker">{item}</span>
                  <span className="home-category-title">
                    Explore <span aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>

            <div className="home-category-more">
              <Link to="/products" className="home-category-more-link">
                Explore all categories <ArrowRight size={15} />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* MEHNDI ARTISTRY SERVICE PROMO */}
      <section className="mehndi-service-promo" id="mehndi-artistry">
        <Reveal variant="slide-left" className="mehndi-service-copy">
          <div className="eyebrow">BEAUTY FOR YOUR SPECIAL MOMENTS</div>
          <h2>
            More than henna.
            <br />
            <em>It's artistry.</em>
          </h2>
          <p>
            Make your celebrations unforgettable with custom mehndi designs,
            natural henna, and experienced artistry for every occasion.
          </p>
          <ul className="mehndi-service-list">
            <li>Bridal &amp; wedding mehndi</li>
            <li>Engagements and celebrations</li>
            <li>Festivals, baby showers &amp; special occasions</li>
            <li>We travel across Kannur &amp; Calicut</li>
          </ul>
          <button
            className="button dark"
            type="button"
            onClick={bookMehndiArtist}
          >
            Book your artist <ArrowRight size={17} />
          </button>
        </Reveal>

        <div className="mehndi-gallery">
          <Reveal variant="image-curtain" className="mehndi-gallery-main">
            <img src="/images/mehndi1.jpeg" alt="Mehndi design 1" loading="lazy" decoding="async" />
          </Reveal>
          <div className="mehndi-gallery-side">
            <Reveal variant="zoom-soft" delay={120}>
              <img src="/images/henna2.jpeg" alt="Mehndi design 2" loading="lazy" decoding="async" />
            </Reveal>
            <Reveal variant="zoom-soft" delay={240}>
              <img src="/images/henna3.jpeg" alt="Mehndi design 3" loading="lazy" decoding="async" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <Reveal variant="fade-up" as="section" className="quote">
        <span>“</span>
        <p>
          Every little swirl tells a story.
          <br />
          <em>Make yours beautiful.</em>
        </p>
        <small>THE HENNA SHOPE PROMISE</small>
      </Reveal>
    </main>
  );
}
