import React, { useState } from 'react';
import { ArrowRight, Instagram, Leaf, MessageCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function Contact() {
  const [submitting, setSubmitting] = useState(false);

  const whatsappNumber = (
    import.meta.env.VITE_WHATSAPP_NUMBER || ''
  ).replace(/\D/g, '');

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const enquiry = {
      name: formData.get('contactName'),
      email: formData.get('contactEmail'),
      subject: formData.get('contactSubject'),
      message: formData.get('contactMessage'),
    };

    try {
      setSubmitting(true);

      const API_URL = import.meta.env.VITE_API_URL;

      const response = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enquiry),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to send your enquiry.');
      }

      await Swal.fire({
        title: 'Message Sent!',
        text: 'Thank you for contacting The Henna Shope. We will get back to you soon.',
        icon: 'success',
        confirmButtonColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
      });

      form.reset();
    } catch (error) {
      Swal.fire({
        title: 'Unable to Send',
        text: error.message || 'Something went wrong. Please try again.',
        icon: 'error',
        confirmButtonColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <section className="brand-contact" id="contact">
        <div className="contact-heading">
          <div className="eyebrow">
            <span className="story-eyebrow-dot" /> WE'RE HERE FOR YOU
          </div>

          <h1>
            Let's make something
            <br />
            <em>beautiful together.</em>
          </h1>

          <p>
            Questions about an order, a product, or simply want to say hello?
            Send us a message. We'd love to hear from you.
          </p>
        </div>

        <div className="contact-layout">
          <div className="contact-details">
            <a
              className="contact-card"
              href={
                whatsappNumber
                  ? `https://wa.me/${whatsappNumber}`
                  : undefined
              }
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-icon">
                <MessageCircle size={21} />
              </span>

              <span>
                <small>QUICKEST WAY TO REACH US</small>
                <b>Chat on WhatsApp</b>
                <em>Let's talk about what you need</em>
              </span>

              <ArrowRight size={18} className="contact-arrow" />
            </a>

            <a
              className="contact-card"
              href="https://www.instagram.com/the__hennashope?dmpr=MWdzYzAxMXdjdGdkZg==/"
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-icon">
                <Instagram size={21} />
              </span>

              <span>
                <small>FOLLOW OUR JOURNEY</small>
                <b>Find us on Instagram</b>
                <em>Henna inspiration and little updates</em>
              </span>

              <ArrowRight size={18} className="contact-arrow" />
            </a>

            <div className="contact-note">
              <Leaf size={19} />

              <p>
                <b>A little note</b>
                <br />
                We aim to make every interaction as thoughtful as the products
                we share. Thank you for supporting our little store.
              </p>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-top">
              <span>DROP US A LINE</span>
              <small>We'd love to hear from you ✿</small>
            </div>

            <div className="contact-form-row">
              <label>
                Your name

                <input
                  name="contactName"
                  placeholder="Your name"
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Email address

                <input
                  name="contactEmail"
                  type="email"
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                />
              </label>
            </div>

            <label>
              What's this about?

              <input
                name="contactSubject"
                placeholder="Order enquiry, product question..."
                maxLength={150}
                required
              />
            </label>

            <label>
              Your message

              <textarea
                name="contactMessage"
                rows="4"
                placeholder="Tell us a little more..."
                maxLength={5000}
                required
              />
            </label>

            <button
              className="button dark"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Sending...' : 'Send us a message'}
              <ArrowRight size={17} />
            </button>

            <small className="contact-form-foot">
              Your enquiry will be sent directly to our team by email.
            </small>
          </form>
        </div>
      </section>
    </main>
  );
}