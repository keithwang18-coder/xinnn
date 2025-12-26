import * as THREE from 'three';

export const CONFIG = {
  colors: {
    warmRose: new THREE.Color('#E63968'),
    softCherry: new THREE.Color('#FF9EAA'),
    champagne: new THREE.Color('#FFF0D4'),
    warmYellow: new THREE.Color('#FFD700'),
    bg: '#050103',
  },
  counts: {
    leaves: 15000,
    gems: 2000,
    ribbons: 1500,
  },
  // Playlist of upbeat Christmas songs
  playlist: [
    "https://cdn.pixabay.com/audio/2022/12/16/audio_078021c166.mp3", // Jingle Bells Upbeat
    "https://cdn.pixabay.com/audio/2020/12/23/audio_82c6508974.mp3", // We Wish You A Merry Christmas
    "https://cdn.pixabay.com/audio/2024/11/25/audio_4078515093.mp3", // Upbeat Christmas
  ],
  musicUrl: "https://cdn.pixabay.com/audio/2022/12/16/audio_078021c166.mp3"
};

// Placeholder for the user's specific image. 
// In a real scenario, this would be the full base64 string provided.
// Using a high-quality holiday placeholder here to ensure it works out of the box.
export const HERO_IMAGE = "https://images.unsplash.com/photo-1544979590-2799618a2843?q=80&w=1000&auto=format&fit=crop";