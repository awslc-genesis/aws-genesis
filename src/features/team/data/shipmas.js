import genesis from '@/assets/images/team/shipmas/genesis.webp'
import meetup from '@/assets/images/team/shipmas/meetup.webp'
import keepsakes from '@/assets/images/team/shipmas/keepsakes.webp'
import community from '@/assets/images/team/shipmas/community.webp'
import meetupPreview from '@/assets/images/team/shipmas/meetup-preview.webp'
import keepsakesPreview from '@/assets/images/team/shipmas/keepsakes-preview.webp'
import communityPreview from '@/assets/images/team/shipmas/community-preview.webp'
import friends from '@/assets/images/team/shipmas/friends.webp'
import courtyard from '@/assets/images/team/shipmas/courtyard.webp'
import volunteers from '@/assets/images/team/shipmas/volunteers.webp'
import sticker from '@/assets/images/team/shipmas/sticker.webp'
import aws from '@/assets/images/team/shipmas/aws.webp'
import skyline from '@/assets/images/team/shipmas/skyline.webp'

export const shipmas = {
  title: 'Codex Shipmas Manila',
  date: '2026-12-16',
  location: 'Bonifacio Global City, Taguig',
  post: 'https://www.facebook.com/AWSLCGenesis/posts/pfbid0344hwynaGZUWkninChzcn2wgdvy3AiEU6GCqCLZwBSvBEvcVDmuTN9ZcASv87Zukpl',
  story: 'Kacey Francisco and Kharl Asuncion volunteered at the meetup while fellow Genesis member John Christian Austria presented his project. After the demos, the team joined other builders for a Christmas merienda.',
  photos: [
    { src: genesis, width: 1440, height: 1080, alt: 'The three Genesis attendees take a selfie beside the Christmas decorations in BGC.' },
    {
      src: meetup, width: 1440, height: 1080,
      preview: { src: meetupPreview, width: 480, height: 360 },
      alt: 'Genesis and other attendees smile for a group photo inside the meetup venue.',
    },
    {
      src: keepsakes, width: 1440, height: 1080,
      preview: { src: keepsakesPreview, width: 480, height: 360 },
      alt: 'Stickers, pins and other Shipmas keepsakes laid out beside a laptop.',
    },
    {
      src: community, width: 1440, height: 960,
      preview: { src: communityPreview, width: 480, height: 320 },
      alt: 'Four attendees lean in for a photo under the colored lights.',
    },
    { src: friends, width: 1080, height: 1440, alt: 'Five attendees pose together in the event hall.' },
    { src: courtyard, width: 1080, height: 1440, alt: 'High-rise buildings surround a tree-lined courtyard in BGC.' },
    { src: volunteers, width: 1440, height: 810, alt: 'The Genesis trio together at a table during the meetup.' },
    { src: sticker, width: 1440, height: 960, alt: 'A Genesis volunteer holds a small sticker up to the camera.' },
    { src: aws, width: 1080, height: 1440, alt: 'An attendee stands beside an illuminated AWS sign.' },
    { src: skyline, width: 1080, height: 1440, alt: 'The Taguig skyline at dusk, seen across the water.' },
  ],
}
