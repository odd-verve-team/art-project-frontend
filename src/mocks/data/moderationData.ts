import type { Artwork } from '@/types/artwork';
import type { ArtistApplication } from '@/types/moderation';

import Slide01 from '@/assets/hero-slider/slide-01.webp';
import Slide02 from '@/assets/hero-slider/slide-02.webp';
import Slide03 from '@/assets/hero-slider/slide-03.webp';
import Slide05 from '@/assets/hero-slider/slide-05.webp';
import ManifestoArt1 from '@/assets/manifesto/manifesto-art-1.webp';

export const MOCK_MODERATION_ARTWORKS: Artwork[] = [
  {
    id: 101,
    title: 'Afterglow in Ochre',
    image_url: Slide01,
    image_width: 800,
    image_height: 800,
    painting_width: 80,
    painting_height: 80,
    price: '2400.00',
    artist: {
      id: 10,
      first_name: 'Mary',
      last_name: 'Jayn',
      avatar_url:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    },
    description:
      'A quiet study built from layered warm ochre and muted charcoal strokes, balancing presence and stillness.',
    category: 'portrait',
    status: 'pending',
    is_featured: false,
    created_at: '2026-11-26T14:32:00Z',
    year: 2026,
    medium: 'oil',
  },
  {
    id: 102,
    title: 'Fragments of Dusk',
    image_url: Slide02,
    image_width: 700,
    image_height: 900,
    painting_width: 70,
    painting_height: 90,
    price: '1850.00',
    artist: {
      id: 11,
      first_name: 'Arthur',
      last_name: 'Pendleton',
      avatar_url:
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&q=80',
    },
    description:
      'Muted coastal tones layered over raw linen, capturing light fading across geometric planes.',
    category: 'cubism',
    status: 'pending',
    is_featured: false,
    created_at: '2026-11-24T10:15:00Z',
    year: 2026,
    medium: 'acrylic',
  },
  {
    id: 103,
    title: 'Intersection of Forms',
    image_url: Slide03,
    image_width: 1000,
    image_height: 800,
    painting_width: 100,
    painting_height: 80,
    price: '3100.00',
    artist: {
      id: 14,
      first_name: 'Sophia',
      last_name: 'Vane',
      avatar_url:
        'https://images.unsplash.com/photo-1417436026361-a033044d901f?auto=format&fit=crop&w=600&q=80',
    },
    description:
      'Architectural geometry softened by atmospheric washes of deep indigo and mineral pigments.',
    category: 'abstractionism',
    status: 'pending',
    is_featured: false,
    created_at: '2026-11-21T16:40:00Z',
    year: 2025,
    medium: 'mixed_media',
  },
  {
    id: 104,
    title: 'Quiet Shore Study',
    image_url: Slide05,
    image_width: 600,
    image_height: 800,
    painting_width: 60,
    painting_height: 80,
    price: '1200.00',
    artist: {
      id: 12,
      first_name: 'Elena',
      last_name: 'Rostova',
      avatar_url:
        'https://images.unsplash.com/photo-1546689241-ba21ab8c5d2e?auto=format&fit=crop&w=600&q=80',
    },
    description:
      'Minimalist seascape painted with restrained brushstrokes and pale mineral pigments.',
    category: 'impressionism',
    status: 'approved',
    is_featured: false,
    created_at: '2026-11-18T09:20:00Z',
    year: 2025,
    medium: 'oil',
  },
  {
    id: 105,
    title: 'Lines of Labour',
    image_url: ManifestoArt1,
    image_width: 500,
    image_height: 700,
    painting_width: 50,
    painting_height: 70,
    price: '800.00',
    artist: {
      id: 13,
      first_name: 'Danylo',
      last_name: 'Kravets',
      avatar_url:
        'https://images.unsplash.com/photo-1509635214689-98ef31ec7e82?auto=format&fit=crop&w=600&q=80',
    },
    description:
      'Expressive ink study on textured cotton paper focusing on rhythm and hand gesture.',
    category: 'modern',
    status: 'rejected',
    is_featured: false,
    created_at: '2026-11-14T18:05:00Z',
    year: 2024,
    medium: 'graphics',
  },
];

export const MOCK_MODERATION_ARTISTS: ArtistApplication[] = [
  {
    id: 201,
    first_name: 'Kateryna',
    last_name: 'Savchenko',
    email: 'kateryna.savchenko@studio.ua',
    phone_number: '+380 67 412 88 90',
    avatar_url:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    address: {
      country: 'Ukraine',
      city: 'Kyiv',
      postal_code: '01030',
    },
    bio: 'Contemporary painter working primarily with oil and natural earth pigments on unprimed linen.',
    statement:
      'My practice examines how architecture and memory leave quiet traces across everyday spaces.',
    style: 'Minimalist Abstraction & Portrait',
    art_categories: ['abstractionism', 'portrait', 'modern'],
    social_media: {
      instagram: 'https://instagram.com/ksavchenko.art',
      twitter: null,
      telegram: 'https://t.me/ksavchenko_studio',
      facebook: null,
    },
    application_status: 'pending',
    created_at: '2026-11-27T11:20:00Z',
  },
  {
    id: 202,
    first_name: 'Marek',
    last_name: 'Nowak',
    email: 'marek.nowak@atelier.pl',
    phone_number: '+48 501 234 567',
    avatar_url:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    address: {
      country: 'Poland',
      city: 'Krakow',
      postal_code: '30-552',
    },
    bio: 'Visual artist focused on large-scale acrylic compositions and experimental printmaking.',
    statement:
      'I build tension between industrial rhythm and soft atmospheric light.',
    style: 'Neo-Cubism & Lithography',
    art_categories: ['cubism', 'modern'],
    social_media: {
      instagram: 'https://instagram.com/mareknowak_works',
      twitter: 'https://x.com/mnowak_atelier',
      telegram: null,
      facebook: 'https://facebook.com/mareknowakart',
    },
    application_status: 'pending',
    created_at: '2026-11-25T15:45:00Z',
  },
  {
    id: 203,
    first_name: 'Clara',
    last_name: 'Lindqvist',
    email: 'clara@lindqvistart.se',
    phone_number: '+46 70 555 01 92',
    avatar_url:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    address: {
      country: 'Sweden',
      city: 'Gothenburg',
      postal_code: '411 04',
    },
    bio: 'Nordic landscape painter exploring winter light, fog, and coastal horizons.',
    statement:
      'Restraint in color allows subtle changes in texture to carry the whole image.',
    style: 'Atmospheric Impressionism',
    art_categories: ['landscape', 'impressionism'],
    social_media: {
      instagram: 'https://instagram.com/clara.lindqvist.art',
      twitter: null,
      telegram: null,
      facebook: null,
    },
    application_status: 'approved',
    created_at: '2026-11-19T09:10:00Z',
  },
  {
    id: 204,
    first_name: 'Luca',
    last_name: 'Ferraro',
    email: 'luca.ferraro@mail.it',
    phone_number: '+39 02 9475 1120',
    avatar_url:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    address: {
      country: 'Italy',
      city: 'Milan',
      postal_code: '20121',
    },
    bio: 'Mixed-media illustrator blending archival collage with surrealist motifs.',
    statement:
      'Every collage is a dialogue between discarded print history and contemporary irony.',
    style: 'Surrealism & Pop Art',
    art_categories: ['surrealism', 'pop_art'],
    social_media: {
      instagram: 'https://instagram.com/lucaferraro_studio',
      twitter: 'https://x.com/lferraro_art',
      telegram: null,
      facebook: null,
    },
    application_status: 'rejected',
    created_at: '2026-11-15T17:30:00Z',
  },
];

export const addArtworkToModerationQueue = (artwork: Artwork) => {
  MOCK_MODERATION_ARTWORKS.unshift(artwork);
};
