import React from 'react';
import { ListMusic, Play, Pause, X } from 'lucide-react';
import { Playlist, Song } from '../App';

interface PlaylistViewProps {
  playlist: Playlist;
  currentSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onRemoveFromPlaylist: (playlistId: string, songId: string) => void;
  onDeletePlaylist: (id: string) => void;
  formatDuration: (sec: number) => string;
  apiUrl: string;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({
  playlist,
  currentSong,
  isPlaying,
  onPlaySong,
  onRemoveFromPlaylist,
  onDeletePlaylist,
  formatDuration,
  apiUrl,
}) => {
  const songs = playlist.songs_data || [];

  return (
    <div>
      <div className="playlist-header">
        <div className="playlist-cover">
          <ListMusic size={80} />
        </div>
        <div className="playlist-info">
          <div className="playlist-badge">Playlist</div>
          <h2 className="playlist-name">{playlist.name}</h2>
          <p className="playlist-desc">{playlist.description || 'Sin descripción'}</p>
          <div className="playlist-meta">
            <span>{songs.length} canciones</span>
            {!playlist.is_default && (
              <button onClick={() => onDeletePlaylist(playlist.id)} className="delete-playlist">
                Eliminar playlist
              </button>
            )}
          </div>
        </div>
      </div>

      {songs.length === 0 ? (
        <div className="empty-state">
          <p>Esta playlist está vacía</p>
          <button className="link-green">Añadir canciones desde la biblioteca</button>
        </div>
      ) : (
        <div className="songs-list">
          {songs.map((song, idx) => {
            const isActive = currentSong?.id === song.id;
            return (
              <div key={song.id} className="song-item">
                <div className="song-index">
                  {isActive && isPlaying ? <span className="now-playing">♪</span> : idx + 1}
                </div>
                <button
                  onClick={() => onPlaySong(song)}
                  className="song-play-btn"
                >
                  {isActive && isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <div className="song-details">
                  <div className={`song-title ${isActive ? 'active' : ''}`}>{song.title}</div>
                  <div className="song-artist">{song.artist}</div>
                </div>
                <div className="song-duration">{formatDuration(song.duration)}</div>
                {!playlist.is_default && (
                  <button
                    onClick={() => onRemoveFromPlaylist(playlist.id, song.id)}
                    className="icon-btn default remove-song"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};