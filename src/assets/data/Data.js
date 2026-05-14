const dashboardCalendar = {
  tithi: 'Ekadashi',
  vaara: 'Monday',
  nakshatra: 'Rohini',
};

const topStories = [
  { id: 1, title: 'Laksha Deepa', image: 'https://picsum.photos/400/300?random=1' },
  { id: 2, title: 'Guru Sandesha', image: 'https://picsum.photos/400/300?random=2' },
  { id: 3, title: 'Temple Festival', image: 'https://picsum.photos/400/300?random=3' },
  { id: 4, title: 'Spiritual Talk', image: 'https://picsum.photos/400/300?random=4' },
];

const liveNowStories = [
  { id: 1, title: 'Laksha Deepa', image: 'https://picsum.photos/400/300?random=1' },
  { id: 2, title: 'Guru Sandesha', image: 'https://picsum.photos/400/300?random=2' },
  { id: 3, title: 'Temple Festival', image: 'https://picsum.photos/400/300?random=3' },
  { id: 4, title: 'Spiritual Talk', image: 'https://picsum.photos/400/300?random=4' },
];

const ads = [
  {
    id: '1',
    image: 'https://picsum.photos/800/400?random=11',
    caption: null,
  },
  {
    id: '2',
    image: 'https://picsum.photos/800/400?random=12',
    caption: null,
  },
  {
    id: '3',
    image: 'https://picsum.photos/800/400?random=13',
    caption: 'Donate for education support',
  },
];

const donateData = [
  {
    id: '1',
    name: 'Rashmi Poojary',
    location: 'Karkala',
    title: 'Medical Support for Surgery',
    description:
      'Please help Rashmi for his urgent surgery. Your support can save a life.',
    category: 'Medical',
    amount: 500000,
    raisedAmount: 45000,
    donateStep: 5000,
    image: 'https://i.pravatar.cc/150?img=47',
  },
  {
    id: '2',
    name: 'Prakash Poojary',
    location: 'Karkala',
    title: 'Education Support for Higher Study',
    description:
      'Please help Prakash for his higher education. Your support can help his education.',
    category: 'Education',
    amount: 500000,
    raisedAmount: 125000,
    donateStep: 10000,
    image: 'https://i.pravatar.cc/150?img=12',
  },
];

const storiesData = [
  {
    id: '1',
    title: 'Guru Sandesha',
    speaker: 'Yuvavahini',
    location: 'Karkala',
    date: '09/01/2026',
    description:
      'Guru Sandesha focuses on discipline and devotion. Join the live session to understand the meaning of Ekadashi and practical values for daily life.',
    images: [
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b',
      'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    ],
    category: 'Spiritual',
  },
  {
    id: '2',
    title: 'Life Values Talk',
    speaker: 'Yuvavahini',
    location: 'Karkala',
    date: '10/01/2026',
    description: 'An inspiring talk on how to apply spiritual values in daily life.',
    images: [
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
    ],
    category: 'Education',
  },
];

const liveEvents = [
  {
    id: 1,
    title: 'Nayarana Guru Jayathi',
    organizer: 'Billava Sangha @ Miyar',
    time: '9:00 AM',
    image: 'https://picsum.photos/200/150?random=1',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1',
    live: true,
    action: 'Join Now',
  },
  {
    id: 2,
    title: 'Guru Sandesha',
    organizer: 'Yuvavahini @ Karkala',
    time: '10:00 AM',
    image: 'https://picsum.photos/200/150?random=2',
    youtubeUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    live: true,
    viewers: '100k',
    action: 'Join Now',
  },
  {
    id: 3,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=3',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 4,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 5,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 6,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 7,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 8,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
  {
    id: 9,
    title: 'Kesarda Gobbu',
    organizer: 'Youth Billava @ Karkala',
    time: '8:30 AM, Sunday 25 Jun',
    image: 'https://picsum.photos/200/150?random=4',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    live: false,
    reminder: 'Start in 30 mins',
    action: 'Set Reminder',
  },
];

const jobsData = [
  {
    id: '1',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://randomuser.me/api/portraits/women/44.jpg',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'UI developer, Kubernetes, CSS, UX, full stack developer',
    type: 'Full-Time',
    experience: '2-4 yrs',
    salary: 'INR 2-4 LPA',
    postedAt: '3d ago',
  },
  {
    id: '2',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://via.placeholder.com/100',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'React, JavaScript, frontend development',
    type: 'Full-Time',
    experience: '1-3 yrs',
    salary: 'INR 3-5 LPA',
    postedAt: '3d ago',
  },
  {
    id: '3',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://via.placeholder.com/100',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'UI developer, Kubernetes, CSS, UX, full stack developer',
    type: 'Full-Time',
    experience: '2-4 yrs',
    salary: 'INR 2-4 LPA',
    postedAt: '3d ago',
  },
];

const applicationStatus = [
  {
    id: '1',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://randomuser.me/api/portraits/women/44.jpg',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'UI developer, Kubernetes, CSS, UX, full stack developer',
    type: 'Full-Time',
    experience: '2-4 yrs',
    salary: 'INR 2-4 LPA',
    postedAt: '3d ago',
  },
  {
    id: '2',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://via.placeholder.com/100',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'React, JavaScript, frontend development',
    type: 'Full-Time',
    experience: '1-3 yrs',
    salary: 'INR 3-5 LPA',
    postedAt: '3d ago',
  },
  {
    id: '3',
    name: 'INBI NextGen Innovation Ltd.',
    logo: 'https://via.placeholder.com/100',
    location: 'Sakina, Plaza, Karkala',
    role: 'Software Developer',
    description: 'UI developer, Kubernetes, CSS, UX, full stack developer',
    type: 'Full-Time',
    experience: '2-4 yrs',
    salary: 'INR 2-4 LPA',
    postedAt: '3d ago',
  },
];

// Temporary API verification mode:
// keep the module in place, but return empty data so any remaining
// local/mock-data dependency becomes visible during testing.
export const getDashboardCalendar = () => ({});

export const getTopStories = () => [];

export const getLiveNowStories = () => [];

export const getAds = () => [...ads];

export const getDonateData = () => [];

export const getStoriesData = () => [];

export const getLiveEvents = () => [];

export const getJobsData = () => [];

export const getApplicationStatus = () => [];
