// Only the name, role, program and public portrait belong in the directory.
import francisco from '@/assets/images/leads/FRANCISCO-CEO.jpg'
import asuncion from '@/assets/images/team/asuncion.webp'
import madronio from '@/assets/images/team/madronio.webp'
import bundukin from '@/assets/images/team/bundukin.webp'
import sunga from '@/assets/images/team/sunga.webp'
import bumagat from '@/assets/images/team/bumagat.webp'
import sapad from '@/assets/images/team/sapad.webp'
import tipay from '@/assets/images/team/tipay.webp'
import tandaguen from '@/assets/images/team/tandaguen.webp'
import gawat from '@/assets/images/team/gawat.webp'
import franco from '@/assets/images/team/franco.webp'
import chavenia from '@/assets/images/team/chavenia.webp'
import manalili from '@/assets/images/team/manalili.webp'
import gomez from '@/assets/images/team/gomez.webp'
import dador from '@/assets/images/team/dador.webp'
import torres from '@/assets/images/team/torres.webp'
import lapus from '@/assets/images/team/lapus.webp'
import delaCruz from '@/assets/images/team/dela-cruz.webp'
import claveria from '@/assets/images/team/claveria.webp'
import pascual from '@/assets/images/team/pascual.webp'
import gozum from '@/assets/images/team/gozum.webp'

const IT = 'BS Information Technology'
const CS = 'BS Computer Science'

function officer(name, role, program, photo, width, height = width) {
  return { name, role, program, photo, width, height }
}

export const people = {
  francisco: officer('Kacey Francisco', 'CEO / Lead', 'BS Electronics Engineering', francisco, 1706),
  asuncion: officer('Kharl P. Asuncion', 'Co-lead', CS, asuncion, 719),
  madronio: officer('Jasmine D. Madronio', 'Executive Secretary', IT, madronio, 512),
  bundukin: officer('Elton John Lennon C. Bundukin', 'Technical Lead', IT, bundukin, 736, 981),
  sunga: officer('Justin Angelo P. Sunga', 'Vice Chief', IT, sunga, 790),
  bumagat: officer('Thristan Dave Bumagat', 'Associate Vice Chief', null, bumagat, 370),
  franco: officer('King Paolo D. Franco', 'Tech Officer', CS, franco, 600),
  chavenia: officer('John Andrei C. Chavenia', 'Tech Officer', CS, chavenia, 790, 830),
  torres: officer('Allen Ferdinald Torres', 'Chief Marketing and Creative Officer', CS, torres, 790),
  lapus: officer('Jose Ishmael R. Lapus', 'Vice Chief Marketing and Creative Officer', CS, lapus, 790),
  delaCruz: officer('Haggaeah Louise T. Dela Cruz', 'Assistant Vice Chief Marketing and Creative Officer', IT, delaCruz, 790),
  claveria: officer('Chantelle B. Claveria', 'Marketing and Creative Officer', CS, claveria, 600),
  pascual: officer('Lord Angel N. Pascual', 'Marketing and Creative Officer', IT, pascual, 675),
  gozum: officer('Alexia Mikylee F. Gozum', 'Marketing and Creative Officer', 'BS Civil Engineering', gozum, 411, 531),
  manalili: officer('John Emmanuel D. Manalili', 'Chief Relation', IT, manalili, 790),
  gomez: officer('Carl Josef R. Gomez', 'Relations Associate Vice-Chief', CS, gomez, 600),
  dador: officer('Gabriel D. Dador', 'Relations Associate', 'BSCS - 3A', dador, 294),
  sapad: officer('John Michael Sapad', 'Chief of Operation', IT, sapad, 420),
  tipay: officer('Justine Carl Tipay', 'Vice Chief of Operation', null, tipay, 600),
  tandaguen: officer('Jimuel Tandaguen', 'Associate Chief of Operations', null, tandaguen, 600),
  gawat: officer('Mic Andre Gawat', 'Finance Lead', IT, gawat, 2048),
}
