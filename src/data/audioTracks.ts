export interface TetYoutubeTrack {
  title: string;
  artist: string;
  videoId: string;
  fallbackAudioUrl: string;
  fallbackNotes: number[];
  stepMs: number;
}

export type TetMusicTrack = TetYoutubeTrack;

export const TET_PLAYLIST: TetYoutubeTrack[] = [
  {
    title: 'Đi Về Nhà',
    artist: 'Đen x JustaTee',
    videoId: 'vTJdVE_gjI0',
    fallbackAudioUrl: '/audio/phuc-loc-sum-vay.mp3',
    fallbackNotes: [62, 67, 69, 71, 69, 67, 64, 62, 67, 71, 74, 71, 69, 67, 64, 62],
    stepMs: 640,
  },
  {
    title: 'Đi Để Trở Về',
    artist: 'Soobin',
    videoId: 'iy53wPnNCYU',
    fallbackAudioUrl: '/audio/xuan-an-khang.mp3',
    fallbackNotes: [60, 64, 67, 69, 72, 69, 67, 64, 62, 64, 60, 67, 69, 72, 74, 72],
    stepMs: 520,
  },
  {
    title: 'Đi Để Trở Về 2',
    artist: 'Soobin',
    videoId: 'XWhdbZ9-uGA',
    fallbackAudioUrl: '/audio/phuc-loc-sum-vay.mp3',
    fallbackNotes: [62, 67, 69, 71, 69, 67, 64, 62, 67, 71, 74, 71, 69, 67, 64, 62],
    stepMs: 640,
  },
  {
    title: 'Tết Này Con Sẽ Về',
    artist: 'Bùi Công Nam',
    videoId: 'YGhE2HZ8g8M',
    fallbackAudioUrl: '/audio/tan-nien-cat-tuong.mp3',
    fallbackNotes: [67, 69, 71, 74, 76, 74, 71, 69, 67, 74, 76, 79, 76, 74, 71, 67],
    stepMs: 460,
  },
  {
    title: 'Năm Qua Đã Làm Gì',
    artist: 'Bùi Công Nam',
    videoId: 'uUZeeioMT2c',
    fallbackAudioUrl: '/audio/xuan-an-khang.mp3',
    fallbackNotes: [60, 64, 67, 69, 72, 69, 67, 64, 62, 64, 60, 67, 69, 72, 74, 72],
    stepMs: 520,
  },
  {
    title: 'Một Năm Mới Bình An',
    artist: '',
    videoId: 'Thf6-faRGI4',
    fallbackAudioUrl: '/audio/tan-nien-cat-tuong.mp3',
    fallbackNotes: [67, 69, 71, 74, 76, 74, 71, 69, 67, 74, 76, 79, 76, 74, 71, 67],
    stepMs: 460,
  },
  {
    title: 'Tết Đong Đầy',
    artist: '',
    videoId: 'gOtfJ151ue4',
    fallbackAudioUrl: '/audio/xuan-an-khang.mp3',
    fallbackNotes: [60, 64, 67, 69, 72, 69, 67, 64, 62, 64, 60, 67, 69, 72, 74, 72],
    stepMs: 520,
  },
];

export const TET_MUSIC_PLAYLIST = TET_PLAYLIST;

export function getNextTrackIndex(currentIndex: number, delta: number, total = TET_PLAYLIST.length): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function formatTrackArtistLabel(track: Pick<TetYoutubeTrack, 'artist'>): string {
  return track.artist.trim() ? `${track.artist.trim()} · Nhạc Xuân` : 'Giai điệu Tết Việt';
}
