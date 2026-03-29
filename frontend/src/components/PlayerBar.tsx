import React, { useRef, useEffect } from 'react';
import { Music, Heart, SkipBack, Play, Pause, SkipForward, Volume2 } from 'lucide-react';
import { Song, PlaylistMap } from '../App';

interface PlayerBarProps {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (vol: number) => void;
  onTimeUpdate: (time: number) => void;
  onEnded: () => void;
  playlists: PlaylistMap;
  onToggleLike: (song: Song) => void;
  formatDuration: (sec: number) => string;
  apiUrl: string;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentSong,
  isPlaying,
  currentTime,
  volume,
  onTogglePlay,
  onPrev,
  onNext,
  onVolumeChange,
  onTimeUpdate,
  onEnded,
  playlists,
  onToggleLike,
  formatDuration,
  apiUrl,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current && currentSong) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log('play error', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSong]);

  if (!currentSong) return null;

  const isLiked = playlists.liked?.songs?.includes(currentSong.id) || false;

  return (
    <div className="player-bar">
      <div className="player-info">
        <div className="player-thumb">
          {currentSong.thumbnail ? (
            <img 
              src={`${apiUrl}/thumbnails/${currentSong.thumbnail}`} 
              alt={currentSong.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <Music size={24} />
          )}
        </div>
        <div className="player-text">
          <div className="player-title">{currentSong.title}</div>
          <div className="player-artist">{currentSong.artist}</div>
        </div>
        <button
          onClick={() => onToggleLike(currentSong)}
          className={`icon-btn ${isLiked ? 'liked' : 'default'}`}
        >
          <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="player-controls">
        <div className="control-buttons">
          <button onClick={onPrev} className="control-btn"><SkipBack size={24} /></button>
          <button onClick={onTogglePlay} className="play-pause">
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>
          <button onClick={onNext} className="control-btn"><SkipForward size={24} /></button>
        </div>
        <div className="progress-container">
          <span>{formatDuration(currentTime)}</span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${(currentTime / (currentSong.duration || 1)) * 100}%` }}
            />
          </div>
          <span>{formatDuration(currentSong.duration)}</span>
        </div>
      </div>

      <div className="volume-control">
        <Volume2 size={20} />
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="volume-slider"
        />
      </div>

      <audio
        ref={audioRef}
        src={`${apiUrl}/stream/${currentSong.id}`}
        onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
        onEnded={onEnded}
      />
    </div>
  );
};