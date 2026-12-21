import { basicForm, hackathonForm } from './forms.js'

// ─────────────────────────────────────────────────────────────────────────────
// Every Genesis event, in one place. The Events page (/events), each event's
// own page (/events/<slug>) and the home page's Latest Events strip all read
// this list, so adding or editing an event here updates the whole site.
//
// Undated events stay in list order. Dated events sort soonest first and past ones
// newest first. Whether an event is upcoming, happening now or past is worked
// out from its dates (Philippine time), so nothing needs moving once it's over.
//
// Fields
//   slug          Address of its page: /events/<slug>. Lowercase, dashes,
//                 unique. Registrations land in a Google Sheets tab of this name.
//   title         Event name.
//   type          Filter label. Hackathons use the team form, others the basic form.
//   shortTitle    Compact name for the homepage ticket.
//   artwork       Genesis illustration used until a photoFile is supplied.
//   registration  true if people sign up for it on this site, false if not.
//                 Only events with true show a form and send to Google Sheets.
//   date          First day, 'YYYY-MM-DD'. Leave it out while the date is still
//                 to be announced; the event then shows as upcoming, 'Date TBA'.
//   endDate       Last day, for events longer than a day (optional).
//   time          Shown as written, e.g. '1:00 – 4:00 PM' (optional).
//   place         Venue, or 'Online'. Omit until confirmed.
//   mode          'In person', 'Online' or 'Hybrid' (optional).
//   summary       One or two sentences for cards.
//   about         Paragraphs for the event's page (optional).
//   details       Extra facts shown as a list: [{ label, value }] (optional).
//   photoFile     Image in src/assets/images/events. Supply photoWidth and
//                 photoHeight in pixels for the layout before the image loads.
//   recap         For past events: a link to photos or a write-up (optional).
//
// Optional registration settings, used only when registration is true:
//   closes        Last day to register, 'YYYY-MM-DD'. Otherwise it closes when
//                 the event starts.
//   closed        true to close registration early, e.g. when slots run out.
//   fee           Hackathons only: fee per member in pesos. Adds a Payment step.
//   paymentInfo   Hackathons only: where to send the fee (GCash number…).
//   registerUrl   Register somewhere else instead (a Google Form, Luma…): the
//                 page shows a button to that link and no form.
//   form          Your own questions instead of the type's form (see forms.js).
// ─────────────────────────────────────────────────────────────────────────────
// The club’s action plan sets out the program, not a confirmed schedule.
// Keep dates, times and venues unset until announced. Enable a form only
// after adding its slug to the registration script's allowlist.
const LIST = [
  {
    slug: 'aws-lc-101',
    title: 'AWS LC 101 – Who? What? Where? Why? How?',
    shortTitle: 'AWS LC 101',
    type: 'Orientation',
    artwork: 'orbit',
    registration: false,
    summary: 'Meet the AWS Learning Club at TSU and find out how to join Genesis.',
    about: [
      'Who can take part? What does the club do, and where does it meet? We’ll walk through what Genesis offers students and how to get involved.',
      'Bring your questions about membership, whether you’re curious about the cloud or looking for people to build with.',
    ],
  },
  {
    slug: 'career-ready',
    title: 'AWSLC Genesis Presents: Career Ready – Mastering Soft Skills',
    shortTitle: 'Career Ready',
    type: 'Seminar',
    artwork: 'waves',
    registration: false,
    summary: 'Practice communicating clearly, working with a team and adapting when plans change.',
    about: [
      'How do you explain your ideas to a teammate or respond when a project changes direction? Explore how communication, teamwork and professionalism show up in everyday work.',
      'The session is for students across programs who want to feel more confident applying for jobs and working with others.',
    ],
  },
  {
    slug: 'cloud-foundations',
    title: 'Cloud Foundations – Let’s Get Hands-On with AWS',
    shortTitle: 'Cloud Foundations',
    type: 'Workshop',
    artwork: 'layers',
    registration: false,
    summary: 'Build a small cloud project from start to finish with guidance along the way.',
    about: [
      'Explore how core AWS services such as EC2, S3 and Lambda can work together in a project. Follow the build from the first setup steps to a working result.',
      'You’ll have a project you can explain in an interview or show in your portfolio.',
    ],
  },
  {
    slug: 'design-foundations',
    title: 'Creatives Welcome: Design Foundations – Building Your Visual Voice',
    shortTitle: 'Design Foundations',
    type: 'Workshop',
    artwork: 'petals',
    registration: false,
    summary: 'Explore graphic design tools and learn how visual choices shape a message.',
    about: [
      'Learn the basics of graphic design from industry professionals. See how choices about type, color and composition can help people understand an idea.',
      'Students from any program are welcome, including those exploring design for the first time.',
    ],
  },
  {
    slug: 'cert-ready',
    title: 'Learn from the Masters: Cert Ready – AWS Career & Certification Talk',
    shortTitle: 'Cert Ready',
    type: 'Talk',
    artwork: 'steps',
    registration: false,
    summary: 'Hear from industry professionals about cloud careers and preparing for AWS certification.',
    about: [
      'Learn how professionals approached their exams and how they use cloud skills at work. The talk covers starting points such as AWS Certified Cloud Practitioner.',
      'Explore study resources, compare preparation strategies and bring questions about your own certification path.',
    ],
  },
]

// The form each type uses when registration is true.
function formFor(event) {
  if (event.form) return event.form
  if (event.type === 'Hackathon') {
    return hackathonForm({ fee: event.fee, payment: { instructions: event.paymentInfo } })
  }
  return basicForm()
}

// Turns the simple fields above into what the pages read.
export const EVENTS = LIST.map(event => ({
  photoWidth: 1200,
  photoHeight: 800,
  ...event,
  registration: event.registration
    ? {
        form: formFor(event),
        closes: event.closes,
        closed: event.closed,
        url: event.registerUrl,
        note: event.type === 'Hackathon' ? 'One registration per team. The leader fills this in for everyone.' : undefined,
      }
    : null,
}))
