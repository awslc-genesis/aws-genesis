import amazon from '@/assets/images/partners/amazon.svg'
import github from '@/assets/images/partners/github.svg'
import google from '@/assets/images/partners/google.svg'
import ibm from '@/assets/images/partners/ibm.svg'
import intel from '@/assets/images/partners/intel.svg'
import meta from '@/assets/images/partners/meta.svg'
import microsoft from '@/assets/images/partners/microsoft.svg'
import netflix from '@/assets/images/partners/netflix.svg'
import nvidia from '@/assets/images/partners/nvidia.svg'
import samsung from '@/assets/images/partners/samsung.svg'
import spotify from '@/assets/images/partners/spotify.svg'
import stripe from '@/assets/images/partners/stripe.svg'

// Keep the credits in index.html in sync with these logos. The optional scale
// balances the apparent size of wordmarks with different aspect ratios.
export const PARTNERS = [
  { name: 'Google', src: google, width: 272, height: 92 },
  { name: 'Microsoft', src: microsoft, width: 3376, height: 720 },
  { name: 'Amazon', src: amazon, width: 603, height: 182, scale: 1.1 },
  { name: 'Meta', src: meta, width: 948, height: 191 },
  { name: 'Netflix', src: netflix, width: 1024, height: 277, scale: 0.85 },
  { name: 'Spotify', src: spotify, width: 559, height: 168 },
  { name: 'NVIDIA', src: nvidia, width: 6302, height: 1182, scale: 0.8 },
  { name: 'GitHub', src: github, width: 1020, height: 291, scale: 0.9 },
  { name: 'Stripe', src: stripe, width: 360, height: 150, scale: 1.2 },
  { name: 'Intel', src: intel, width: 3954, height: 1559, scale: 1.2 },
  { name: 'IBM', src: ibm, width: 1075, height: 401 },
  { name: 'Samsung', src: samsung, width: 7051, height: 1080, scale: 0.65 },
]
