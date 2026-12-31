import { people } from './people'
import { shipmas } from './shipmas'

// Draft department descriptions. Membership is separate from department recruitment.
// Keep each application value stable for Sheets. Mirror recruiting changes in
// CLOSED_DEPARTMENTS in integrations/google-sheets/Code.gs before accepting applications.
export const departments = [
  {
    slug: 'executive',
    name: 'Executive Team',
    description: 'We bring the departments together to plan the year, set priorities and make sure members have a say in what Genesis builds next.',
    lead: people.francisco,
    members: [people.asuncion, people.madronio],
    memory: shipmas,
  },
  {
    slug: 'tech',
    name: 'Tech',
    description: 'We build the club’s website, design hands-on cloud labs and help fellow students take their first projects from an idea to a working demo.',
    lead: people.bundukin,
    members: [people.sunga, people.bumagat, people.franco, people.chavenia],
    application: 'Tech Team',
    recruiting: false,
  },
  {
    slug: 'marketing-and-creatives',
    name: 'Marketing & Creatives',
    description: 'We design event posters, write announcements and tell the stories behind our projects through photography, video and social media.',
    lead: people.torres,
    members: [people.lapus, people.delaCruz, people.claveria, people.pascual, people.gozum],
    application: 'Creatives',
    recruiting: false,
  },
  {
    slug: 'relations',
    name: 'Relations',
    description: 'We connect Genesis with speakers, student organizations and industry partners who can bring new perspectives and opportunities to campus.',
    lead: people.manalili,
    members: [people.gomez, people.dador],
    application: 'Relations',
    recruiting: false,
  },
  {
    slug: 'operations',
    name: 'Operations',
    description: 'We turn event plans into schedules, prepare venues and coordinate volunteers so students can arrive, settle in and start learning.',
    lead: people.sapad,
    members: [people.tipay, people.tandaguen],
    application: 'Operations',
    recruiting: false,
  },
  {
    slug: 'finance',
    name: 'Finance',
    description: 'We plan budgets, track expenses and help each department make the most of the resources available for workshops and community events.',
    lead: people.gawat,
    members: [],
    application: 'Finance',
    recruiting: false,
  },
]

export const findDepartment = slug => departments.find(department => department.slug === slug)
