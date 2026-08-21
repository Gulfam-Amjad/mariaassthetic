import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, CalendarDays, Camera, Check, ChevronDown, Clock3,
  Leaf, Mail, MapPin, Menu, MessageCircle, Phone, Send, ShieldCheck, Sparkles, Star, X,
} from 'lucide-react'
import './App.css'
import { clinic, fullAddress, highlights, serviceCategories, slotsForDay } from '../shared/clinic.ts'

type ChatMessage = {
  from: 'bot' | 'user'
  text: string
  suggestBooking?: boolean
}

const services = serviceCategories

const reviews = [
  {
    quote: 'Maria was very kind, warm, hospitable, gentle and thorough. My skin felt soft, moisturized and completely refreshed.',
    name: 'Jennifer Ong Croft',
    treatment: 'Facial treatment',
  },
  {
    quote: 'She makes everything look so natural and is incredibly precise with colours, skin tones, shapes and strokes.',
    name: 'Teara Mann',
    treatment: 'Cosmetic tattoo',
  },
  {
    quote: 'Maria explains each step and gives thoughtful advice for caring for your skin at home. Highly recommend.',
    name: 'Patricia Roxas',
    treatment: 'Skin treatments',
  },
]

const quickReplies = ['How much is microblading?', 'Where are you located?', 'Book an appointment']

function Reveal({ children, className = '', delay = 0 }: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function BookingModal({ open, onClose, initialService }: {
  open: boolean
  onClose: () => void
  initialService?: string
}) {
  const [step, setStep] = useState(1)
  const [selectedService, setSelectedService] = useState(initialService || '')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [name, setName] = useState('')

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index + 1)
    return {
      value: date.toLocaleDateString('en-CA'),
      weekday: date.toLocaleDateString('en-CA', { weekday: 'short' }),
      day: date.getDate(),
      month: date.toLocaleDateString('en-CA', { month: 'short' }),
      slots: slotsForDay(date.getDay()),
    }
  })

  const activeDay = days.find((day) => day.value === selectedDate)
  const times = activeDay?.slots ?? days[0].slots
  const bookingFee = services.find((service) => service.title === selectedService)?.bookingFee

  const chooseDate = (value: string) => {
    setSelectedDate(value)
    setSelectedTime('')
  }

  const nextDisabled =
    (step === 1 && !selectedService) ||
    (step === 2 && (!selectedDate || !selectedTime)) ||
    (step === 3 && !name.trim())

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
          <motion.div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Book an appointment"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          >
            <div className="modal-top">
              <div>
                <span className="eyebrow">Online booking</span>
                <h2>{step === 4 ? 'You’re all set' : 'Make time for you'}</h2>
              </div>
              <button className="icon-button" onClick={onClose} aria-label="Close booking"><X size={20} /></button>
            </div>

            {step < 4 && (
              <div className="booking-progress">
                {[1, 2, 3].map((item) => <span key={item} className={step >= item ? 'active' : ''} />)}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                className="booking-content"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                {step === 1 && (
                  <>
                    <p className="step-label">01 — Choose your experience</p>
                    <div className="service-options">
                      {services.map((service) => (
                        <button
                          key={service.title}
                          className={selectedService === service.title ? 'service-option selected' : 'service-option'}
                          onClick={() => setSelectedService(service.title)}
                        >
                          <span><strong>{service.title}</strong><small>{service.duration} · {service.price}</small></span>
                          <span className="radio">{selectedService === service.title && <Check size={14} />}</span>
                        </button>
                      ))}
                    </div>
                    {bookingFee && <p className="booking-note">{bookingFee}, applied toward your service.</p>}
                  </>
                )}
                {step === 2 && (
                  <>
                    <p className="step-label">02 — Select a date & time</p>
                    <div className="date-options">
                      {days.map((day) => (
                        <button
                          key={day.value}
                          className={selectedDate === day.value ? 'date-option selected' : 'date-option'}
                          onClick={() => chooseDate(day.value)}
                        >
                          <small>{day.weekday}</small><strong>{day.day}</strong><small>{day.month}</small>
                        </button>
                      ))}
                    </div>
                    <p className="availability"><span /> Available appointments · {clinic.hoursSummary}</p>
                    <div className="time-options">
                      {times.map((time) => (
                        <button
                          key={time}
                          disabled={!selectedDate}
                          className={selectedTime === time ? 'time-option selected' : 'time-option'}
                          onClick={() => setSelectedTime(time)}
                        >{time}</button>
                      ))}
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    <p className="step-label">03 — Your details</p>
                    <div className="booking-summary">
                      <div><Sparkles size={18} /><span><small>Treatment</small>{selectedService}</span></div>
                      <div><CalendarDays size={18} /><span><small>Appointment</small>{selectedDate} at {selectedTime}</span></div>
                    </div>
                    <div className="form-grid">
                      <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label>
                      <label>Phone number<input type="tel" placeholder="(587) 000-0000" /></label>
                      <label className="full">Email address<input type="email" placeholder="you@email.com" /></label>
                    </div>
                  </>
                )}
                {step === 4 && (
                  <div className="booking-success">
                    <motion.div
                      className="success-mark"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.1 }}
                    ><Check size={34} /></motion.div>
                    <h3>Thank you, {name || 'beautiful'}.</h3>
                    <p>Your demo appointment request has been received. A confirmation would be sent by text and email.</p>
                    <div className="booking-summary final">
                      <div><Sparkles size={18} /><span><small>Treatment</small>{selectedService}</span></div>
                      <div><Clock3 size={18} /><span><small>Date & time</small>{selectedDate} · {selectedTime}</span></div>
                    </div>
                    <button className="button dark full-button" onClick={onClose}>Done</button>
                    <small className="demo-note">Demo only — no real appointment has been created.</small>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {step < 4 && (
              <div className="modal-actions">
                <button className="text-button" onClick={() => (step === 1 ? onClose() : setStep(step - 1))}>
                  <ArrowLeft size={16} /> {step === 1 ? 'Cancel' : 'Back'}
                </button>
                <button className="button dark" disabled={nextDisabled} onClick={() => setStep(step + 1)}>
                  {step === 3 ? 'Request appointment' : 'Continue'} <ArrowRight size={16} />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function AIReceptionist({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: 'bot', text: 'Hi, I’m Mia, Maria’s virtual receptionist. How can I help you today?' },
  ])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const sendMessage = (text: string) => {
    const clean = text.trim()
    if (!clean) return
    const nextMessages: ChatMessage[] = [...messages, { from: 'user', text: clean }]
    setMessages(nextMessages)
    setInput('')
    setTyping(true)

    const history = nextMessages.map((message) => ({
      role: message.from === 'bot' ? 'assistant' as const : 'user' as const,
      content: message.text,
    }))

    void fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
    })
      .then(async (response) => {
        const data = await response.json() as { text?: string; suggestBooking?: boolean; error?: string }
        if (!response.ok || !data.text) {
          throw new Error(data.error || 'Mia is unavailable right now.')
        }
        setMessages((current) => [
          ...current,
          { from: 'bot', text: data.text!, suggestBooking: data.suggestBooking },
        ])
      })
      .catch(() => {
        setMessages((current) => [
          ...current,
          {
            from: 'bot',
            text: `I’m having trouble reaching the studio system right now. Please call ${clinic.phone} and Maria’s team will look after you.`,
          },
        ])
      })
      .finally(() => setTyping(false))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            className="chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 27 }}
          >
            <div className="chat-header">
              <div className="mia-avatar">M</div>
              <div><strong>Mia</strong><span><i /> AI receptionist · Online</span></div>
              <button className="icon-button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button>
            </div>
            <div className="chat-messages">
              <div className="chat-day">Today</div>
              {messages.map((message, index) => (
                <div key={`${message.text}-${index}`} className={`message ${message.from}`}>
                  {message.text}
                  {message.from === 'bot' && index === 0 && (
                    <div className="quick-replies">
                      {quickReplies.map((reply) => <button key={reply} onClick={() => sendMessage(reply)}>{reply}</button>)}
                    </div>
                  )}
                  {message.from === 'bot' && message.suggestBooking && (
                    <button className="inline-book" onClick={onBook}>Open booking <ArrowRight size={14} /></button>
                  )}
                </div>
              ))}
              {typing && <div className="message bot typing"><span /><span /><span /></div>}
              <div ref={bottomRef} />
            </div>
            <form className="chat-input" onSubmit={submit}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about treatments, pricing..."
                aria-label="Message Mia"
              />
              <button aria-label="Send message" disabled={typing || !input.trim()}><Send size={17} /></button>
            </form>
            <div className="chat-footer"><Sparkles size={12} /> Powered by Groq · Gemini backup</div>
          </motion.aside>
        )}
      </AnimatePresence>
      <motion.button
        className="chat-launcher"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close AI receptionist' : 'Chat with AI receptionist'}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span>Ask Mia</span>}
        {!open && <i />}
      </motion.button>
    </>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingService, setBookingService] = useState('')
  const [activeReview, setActiveReview] = useState(0)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  const openBooking = (service = '') => {
    setBookingService(service)
    setBookingOpen(true)
    setMenuOpen(false)
  }

  return (
    <div className="site-shell">
      <motion.div className="scroll-progress" style={{ scaleX }} />
      <div className="announcement">
        <span>{clinic.hoursSummary} · {clinic.phone}</span>
        <button onClick={() => openBooking()}>Book a visit <ArrowRight size={13} /></button>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Aesthetica Maria home">
          <Leaf size={25} strokeWidth={1.3} />
          <span>AESTHETICA <small>MARIA</small></span>
        </a>
        <nav className={menuOpen ? 'open' : ''}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Treatments <ChevronDown size={13} /></a>
          <a href="#about" onClick={() => setMenuOpen(false)}>Our philosophy</a>
          <a href="#reviews" onClick={() => setMenuOpen(false)}>Stories</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="button dark mobile-book" onClick={() => openBooking()}>Book now</button>
        </nav>
        <button className="button outline header-book" onClick={() => openBooking()}>Book an appointment</button>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="hero-section" id="top">
          <div className="hero-copy">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <span className="eyebrow"><i /> Ethical beauty · Calgary</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08 }}
            >Beauty that feels<br /><em>like you.</em></motion.h1>
            <motion.p
              className="hero-intro"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16 }}
            >Thoughtful skin, beauty and wellness treatments guided by care, honesty, and results you can feel confident in.</motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.24 }}
            >
              <button className="button dark large" onClick={() => openBooking()}>Explore availability <ArrowRight size={17} /></button>
              <a href="#services" className="text-link">Discover treatments <span>↘</span></a>
            </motion.div>
            <motion.div
              className="hero-rating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.45 }}
            >
              <div className="rating-faces"><span>J</span><span>T</span><span>P</span></div>
              <div>
                <div className="stars">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill="currentColor" />)}</div>
                <small>5.0 from 100+ happy clients</small>
              </div>
            </motion.div>
          </div>
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 1.1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src="/images/hero.jpg" alt="Maria at Aesthetica Maria clinic" />
            <div className="hero-image-overlay" />
            <motion.div className="hero-card" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}>
              <span><ShieldCheck size={19} /></span><div><strong>Certified care</strong><small>Expert-led treatments</small></div>
            </motion.div>
            <div className="hero-vertical">SKIN · BEAUTY · WELLNESS</div>
          </motion.div>
        </section>

        <section className="promise-strip" aria-label="Our promises">
          {highlights.map((highlight, index) => (
            <div key={highlight.title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p><strong>{highlight.title}</strong><small>{highlight.text}</small></p>
            </div>
          ))}
        </section>

        <section className="services-section" id="services">
          <Reveal className="section-heading">
            <div><span className="eyebrow">Curated for you</span><h2>Rituals with intention.<br /><em>Results with integrity.</em></h2></div>
            <p>Every treatment begins with listening—then we create a plan that honours your goals, comfort and natural beauty.</p>
          </Reveal>
          <div className="service-grid">
            {services.map((service, index) => (
              <Reveal className="service-card" key={service.title} delay={index * 0.08}>
                <button onClick={() => openBooking(service.title)} aria-label={`Book ${service.title}`}>
                  <div className="service-image">
                    <img src={service.image} alt="" /><span>{String(index + 1).padStart(2, '0')}</span>
                    <div className="service-arrow"><ArrowRight size={18} /></div>
                  </div>
                  <div className="service-body">
                    <small>{service.category}</small><h3>{service.title}</h3><p>{service.description}</p>
                    <div><span>{service.duration}</span><span>{service.price}</span></div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          <Reveal className="center-action">
            <button className="text-link strong" onClick={() => openBooking()}>View all treatments <ArrowRight size={16} /></button>
          </Reveal>
        </section>

        <section className="about-section" id="about">
          <Reveal className="about-visual">
            <img src="/images/studio.jpg" alt="Maria performing a treatment" />
            <div className="experience-seal"><strong>10+</strong><span>Years of<br />dedicated care</span></div>
          </Reveal>
          <Reveal className="about-copy" delay={0.1}>
            <span className="eyebrow">Meet Maria</span>
            <h2>Expertise you can trust.<br /><em>Care you can feel.</em></h2>
            <p className="lead">“Beauty isn’t about changing who you are. It’s about caring for yourself in a way that lets your confidence come through.”</p>
            <p>Maria brings a precise eye, advanced certifications and a deeply personal approach to every appointment. You’ll always understand your options—and never be pushed toward what you don’t need.</p>
            <div className="about-signature">Maria</div>
            <a href="#contact" className="text-link strong">More about our philosophy <ArrowRight size={16} /></a>
          </Reveal>
        </section>

        <section className="space-section">
          <div className="space-copy">
            <Reveal>
              <span className="eyebrow light">Your moment to reset</span>
              <h2>A space designed<br />to help you <em>exhale.</em></h2>
              <p>Step away from the noise. Every detail of our Calgary studio is designed for comfort, privacy and unhurried care.</p>
              <button className="button light" onClick={() => openBooking()}>Plan your visit <ArrowRight size={16} /></button>
            </Reveal>
          </div>
          <motion.div className="space-image" whileInView={{ scale: [1.04, 1] }} transition={{ duration: 1.2 }}>
            <img src="/images/reception.jpg" alt="Aesthetica Maria reception area" />
          </motion.div>
        </section>

        <section className="reviews-section" id="reviews">
          <Reveal className="reviews-top">
            <span className="eyebrow">Client stories</span>
            <div className="review-rating"><strong>5.0</strong><div><div className="stars">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} fill="currentColor" />)}</div><small>Google reviews</small></div></div>
          </Reveal>
          <div className="review-slider">
            <button className="slider-arrow" onClick={() => setActiveReview((activeReview - 1 + reviews.length) % reviews.length)} aria-label="Previous review"><ArrowLeft /></button>
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={activeReview}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
              >
                “{reviews[activeReview].quote}”
                <footer><strong>{reviews[activeReview].name}</strong><span>{reviews[activeReview].treatment}</span></footer>
              </motion.blockquote>
            </AnimatePresence>
            <button className="slider-arrow" onClick={() => setActiveReview((activeReview + 1) % reviews.length)} aria-label="Next review"><ArrowRight /></button>
          </div>
          <div className="review-dots">
            {reviews.map((_, index) => <button key={index} className={index === activeReview ? 'active' : ''} onClick={() => setActiveReview(index)} />)}
          </div>
        </section>

        <section className="cta-section" id="contact">
          <Reveal>
            <Leaf size={34} strokeWidth={1} /><span className="eyebrow">You deserve the time</span>
            <h2>Ready to feel like<br /><em>yourself again?</em></h2>
            <p>Let’s create a treatment plan that feels right for you.</p>
            <button className="button dark large" onClick={() => openBooking()}>Book your visit <ArrowRight size={17} /></button>
            <div className="contact-details">
              <a href={clinic.mapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} /><span><small>Visit</small>{fullAddress}</span></a>
              <a href={clinic.phoneHref}><Phone size={17} /><span><small>Call</small>{clinic.phone}</span></a>
              <a href={`mailto:${clinic.email}`}><Mail size={17} /><span><small>Email</small>{clinic.email}</span></a>
              <div><Clock3 size={17} /><span><small>Hours</small>{clinic.hoursSummary}</span></div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand light-brand" href="#top"><Leaf size={28} strokeWidth={1.2} /><span>AESTHETICA <small>MARIA</small></span></a>
            <p>{clinic.tagline} in {clinic.city}, Alberta.</p>
            <div className="socials"><a href="#" aria-label="Instagram"><Camera size={17} /></a><a href={clinic.phoneHref} aria-label="Phone"><Phone size={17} /></a><a href={`mailto:${clinic.email}`} aria-label="Email"><Mail size={17} /></a></div>
          </div>
          <div className="footer-column"><strong>Explore</strong><a href="#services">Treatments</a><a href="#about">Our philosophy</a><a href="#reviews">Client stories</a><button onClick={() => openBooking()}>Book online</button></div>
          <div className="footer-column"><strong>Visit</strong><a href={clinic.mapsUrl} target="_blank" rel="noreferrer">{clinic.street}</a><span>{clinic.city}, {clinic.province} {clinic.postalCode}</span><span>Mon–Sat 10:00 AM – 6:00 PM</span><span>Sunday 10:00 AM – 4:00 PM</span><a href={clinic.phoneHref}>{clinic.phone}</a></div>
          <div className="footer-column newsletter"><strong>Stay connected</strong><span>Skin wisdom, studio news and thoughtful offers.</span><label><input type="email" placeholder="Your email address" /><button aria-label="Subscribe"><ArrowRight size={16} /></button></label></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Aesthetica Maria</span><span>Privacy · Terms</span><span>Designed with intention</span></div>
      </footer>

      <BookingModal key={`${bookingOpen}-${bookingService}`} open={bookingOpen} onClose={() => setBookingOpen(false)} initialService={bookingService} />
      <AIReceptionist onBook={() => openBooking()} />
    </div>
  )
}

export default App
