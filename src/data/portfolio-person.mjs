// Shared public identity: do not duplicate Person nodes in page-specific graphs.
export const portfolioProfiles = Object.freeze([
  { name: 'GitHub', url: 'https://github.com/smresponsibilities', purpose: 'Source code and open-source contributions' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/mahajanshivam/', purpose: 'Professional experience and project updates' },
  { name: 'Peerlist', url: 'https://peerlist.io/shivammahajan', purpose: 'Project showcases' },
  { name: 'DEV Community', url: 'https://dev.to/shivammahajan', purpose: 'Developer community profile' },
]);
export const portfolioPerson = Object.freeze({
  '@type': 'Person',
  '@id': 'https://shivammahajan.com/#shivam-mahajan',
  name: 'Shivam Mahajan',
  alternateName: ['smresponsibilities', 'mahajanshivam', 'shivammahajan'],
  url: 'https://shivammahajan.com/',
  jobTitle: 'Software Developer',
  description: 'Software developer working on backend services, data pipelines and browser tools.',
  image: 'https://shivammahajan.com/peony-avatar.webp',
  sameAs: portfolioProfiles.map(({ url }) => url),
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Chitkara University' },
});
