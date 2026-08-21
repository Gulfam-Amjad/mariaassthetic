export type Treatment = {
  name: string
  price: string
  duration?: string
  note?: string
}

export type ServiceCategory = {
  id: string
  title: string
  category: string
  description: string
  duration: string
  price: string
  image: string
  bookingFee?: string
  treatments: Treatment[]
}

export const clinic = {
  name: 'Aesthetica Maria',
  tagline: 'Ethical & results-driven beauty and wellness spa',
  owner: 'Maria',
  street: 'Suite 760, 11012 Macleod Trail SE',
  city: 'Calgary',
  province: 'AB',
  postalCode: 'T2J 6A5',
  phone: '(587) 434-7011',
  phoneHref: 'tel:+15874347011',
  email: 'info@aestheticamaria.com',
  mapsUrl: 'https://maps.google.com/?q=760+11012+Macleod+Trail+SE+Calgary+AB+T2J+6A5',
  hoursSummary: 'Monday–Saturday 10am–6pm · Sunday 10am–4pm',
} as const

export const fullAddress = `${clinic.street}, ${clinic.city}, ${clinic.province} ${clinic.postalCode}`

/** Opening hours in 24h minutes-from-midnight, indexed by JS day (0 = Sunday). */
export const openingHours: { open: number; close: number }[] = [
  { open: 10 * 60, close: 16 * 60 },
  { open: 10 * 60, close: 18 * 60 },
  { open: 10 * 60, close: 18 * 60 },
  { open: 10 * 60, close: 18 * 60 },
  { open: 10 * 60, close: 18 * 60 },
  { open: 10 * 60, close: 18 * 60 },
  { open: 10 * 60, close: 18 * 60 },
]

const SLOT_MINUTES = 90

function formatTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60)
  const minute = minutes % 60
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`
}

/** Appointment start times that finish before closing on the given weekday. */
export function slotsForDay(weekday: number) {
  const hours = openingHours[weekday]
  if (!hours) return []
  const slots: string[] = []
  for (let start = hours.open; start + SLOT_MINUTES <= hours.close; start += SLOT_MINUTES) {
    slots.push(formatTime(start))
  }
  return slots
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'cosmetic-tattoo',
    title: 'Cosmetic Tattoo',
    category: 'Permanent makeup',
    description:
      'Internationally certified PhiBrows artistry — brows, lips and eyeliner shaped to your facial proportions.',
    duration: '2–3 hrs',
    price: 'From $590',
    image: '/images/tattoo.jpg',
    bookingFee: '$100 non-refundable booking fee',
    treatments: [
      { name: 'Microblading (PhiBrows)', price: '$695', duration: '2–3 hrs' },
      { name: 'Ombré / Powder Brows', price: '$695', duration: '2–3 hrs' },
      { name: 'Combo Brows (microblading + powder)', price: '$750', duration: '2–3 hrs' },
      { name: 'Lip Blush', price: '$590 and up', duration: '2–3 hrs' },
      { name: 'Upper Eyeliner', price: '$490' },
      { name: 'Lower Eyeliner', price: '$450' },
      { name: 'Dual Eyeliner', price: '$600' },
      { name: 'Colour correction', price: 'Determined at consultation' },
      { name: 'Eyebrow tattoo removal', price: '$220 per session' },
      {
        name: 'Touch-ups',
        price: '$120 (0–3 months) up to $420 (18–24 months)',
        note: '3–6 months $190, 6–9 months $220, 9–12 months $250, 12–18 months $300',
      },
    ],
  },
  {
    id: 'skin-care',
    title: 'Skin Care',
    category: 'Facials & treatments',
    description:
      'Every facial starts with a skin analysis, then pharmaceutical-grade, results-driven products chosen for your skin.',
    duration: '45–60 min',
    price: 'From $145',
    image: '/images/facial.jpg',
    treatments: [
      { name: 'Customized Facial', price: '$145', duration: '60 min' },
      { name: 'Microneedling (Collagen Induction Therapy)', price: '$275', duration: '60 min' },
      { name: 'Cryo Thermal Facial', price: '$245', duration: '45 min' },
      { name: 'Carbon Hollywood Laser Peel', price: '$275', duration: '45 min' },
      { name: 'Korean BB Glow', price: '$275' },
      { name: 'Diamond Dermabrasion', price: '$145' },
      { name: 'Dermaplaning', price: '$145' },
      { name: 'Chemical Peels', price: '$149–$220', note: 'Price depends on the peel selected' },
    ],
  },
  {
    id: 'scalp-hair',
    title: 'Scalp & Hair',
    category: 'Hair restoration',
    description:
      'Scalp micropigmentation and microneedling that soften the look of thinning hair and restore confidence.',
    duration: '2–3 hrs',
    price: 'Consultation',
    image: '/images/hair.jpg',
    treatments: [
      {
        name: 'Scalp Micropigmentation (SMP)',
        price: 'Determined at consultation',
        duration: '2–3 hrs per session',
        note: 'A series of 4 sessions spaced 7–10 days apart',
      },
      {
        name: 'Scalp Microneedling (hair growth restoration)',
        price: 'Determined at consultation',
        note: 'Minimum of 4 treatments recommended',
      },
    ],
  },
  {
    id: 'body-massage',
    title: 'Body & Massage',
    category: 'Body wellness',
    description:
      'Laser hair removal, cryo-thermal sculpting and unhurried massage in a calm, private treatment room.',
    duration: '30–90 min',
    price: 'Consultation',
    image: '/images/massage.jpg',
    treatments: [
      { name: 'Diode Laser Hair Removal', price: 'Depends on the area — package pricing available', note: 'Minimum of six sessions recommended' },
      { name: 'Cryo-Thermal Body Sculpting', price: 'Depends on the area treated' },
      { name: 'Massage & wellness treatments', price: 'Please enquire' },
    ],
  },
]

export const otherServices: Treatment[] = [
  { name: 'Cosmetic Teeth Whitening', price: '$245', duration: '45 min' },
  { name: 'Fine Line / Tiny Tattoo', price: '$95 and up', note: 'Based on size and detail' },
  { name: 'Paramedical Tattoo / Scar Camouflage', price: 'Depends on the area treated' },
]

export const training = {
  title: 'Cosmetic Tattoo Training',
  summary:
    'Maria runs live microblading training covering hygiene, colour theory, brow mapping, skin theory, contraindications and supervised practice on 3D models.',
}

export const policies = [
  'A $100 non-refundable booking fee secures every cosmetic tattoo appointment and goes toward the service.',
  'Please give at least 48 hours notice to reschedule, otherwise a $45 cancellation fee applies.',
  'Arriving more than 15 minutes late is treated as a no-show and the booking fee is forfeited.',
  'Cosmetic tattoo is not suitable during pregnancy, while using Accutane within 6 months, with uncontrolled diabetes, during chemotherapy without doctor approval, or within 3 weeks of botox.',
]

export const highlights = [
  { title: 'PhiBrows certified', text: 'Internationally trained artist' },
  { title: 'Safe pigments', text: 'Health Canada & FDA approved' },
  { title: 'Five-star reviews', text: 'Loved by Calgary clients' },
  { title: 'Financing available', text: '0% on selected services' },
]
