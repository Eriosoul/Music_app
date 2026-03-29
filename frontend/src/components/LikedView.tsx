import React from 'react';
import { Heart, Play, Pause } from 'lucide-react';
import { Song } from '../App';

interface LikedViewProps {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onRemoveFromLiked: (songId: string) => void;
  formatDuration: (sec: number) => string;
  apiUrl: string;
}

export const LikedView: React.FC<LikedViewProps> = ({
  songs,
  currentSong,
  isPlaying,
  onPlaySong,
  onRemoveFromLiked,
  formatDuration,
  apiUrl,
}) => {
  if (songs.length === 0) {
    return (
      <div className="empty-state">
        <Heart size={64} />
        <p>No tienes canciones favoritas aún</p>
        <button className="link-green">Explorar biblioteca</button>
      </div>
    );
  }

  return (
    <div>
      <div className="playlist-header">
        <div className="playlist-cover" style={{ background: 'linear-gradient(135deg, #1db954, #1e3a8a)' }}>
          <Heart size={80} fill="white" color="white" />
        </div>
        <div className="playlist-info">
          <div className="playlist-badge">Playlist</div>
          <h2 className="playlist-name">Me gusta</h2>
          <p className="playlist-desc">{songs.length} canciones que te gustan</p>
        </div>
      </div>

      <div className="songs-list">
        {songs.map((song, idx) => {
          const isActive = currentSong?.id === song.id;
          return (
            <div key={song.id} className="song-item">
              <div className="song-index">{idx + 1}</div>
              <button onClick={() => onPlaySong(song)} className="song-play-btn">
                {isActive && isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <div className="song-details">
                <div className={`song-title ${isActive ? 'active' : ''}`}>{song.title}</div>
                <div className="song-artist">{song.artist}</div>
              </div>
              <div className="song-duration">{formatDuration(song.duration)}</div>
              <button
                onClick={() => onRemoveFromLiked(song.id)}
                className="icon-btn liked remove-song"
              >
                <Heart size={18} fill="currentColor" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};