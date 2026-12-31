import sketch from '@/assets/images/vulpes/sketch.webp'
import character from '@/assets/images/vulpes/character.webp'
import emblem from '@/assets/images/vulpes/emblem.webp'
import cat from '@/assets/images/vulpes/cat.webp'
import field from '@/assets/images/vulpes/field.webp'
import boat from '@/assets/images/vulpes/boat.webp'
import catPreview from '@/assets/images/vulpes/cat-preview.webp'
import fieldPreview from '@/assets/images/vulpes/field-preview.webp'
import boatPreview from '@/assets/images/vulpes/boat-preview.webp'

export const stages = [
  {
    label: 'Sketch', src: sketch, width: 1050, height: 1400,
    caption: 'First sketch by Kacey Francisco',
    alt: 'A sketchbook page with pencil drawings of the fox and notes on the two rings of the seal.',
  },
  {
    label: 'Character', src: character, width: 1280, height: 1197,
    caption: 'Vulpes in color by @tri.arts4',
    alt: 'Vulpes peers over her black glasses, a green striped scarf wrapped around her neck.',
  },
  {
    label: 'Logo', src: emblem, width: 1200, height: 1200,
    caption: 'The AWS Learning Club – Genesis logo',
    alt: 'The finished Genesis logo with Vulpes inside a maroon and gold seal.',
  },
]

export const illustrations = [
  {
    src: cat, width: 1200, height: 1122,
    preview: { src: catPreview, width: 480, height: 449 },
    alt: 'A girl with two-tone hair holding a brown cat against a pink background.',
  },
  {
    src: field, width: 1440, height: 1080,
    preview: { src: fieldPreview, width: 480, height: 360 },
    alt: 'A little orange fox and a chick sharing the shade of a leaf in a sunny meadow.',
  },
  {
    src: boat, width: 735, height: 740,
    preview: { src: boatPreview, width: 477, height: 480 },
    alt: 'A blue portrait reflected in water beside a glowing paper boat.',
  },
]
