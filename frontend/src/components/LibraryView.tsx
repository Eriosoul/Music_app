import React from 'react';
import { Search, Music, Heart, Plus, Trash2, Play, Pause } from 'lucide-react';
import { Song, PlaylistMap } from '../App';

interface LibraryViewProps {
  songs: Song[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  playlists: PlaylistMap;
  currentSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onToggleLike: (song: Song) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  onDeleteSong: (id: string) => void;
  formatDuration: (sec: number) => string;
  apiUrl: string;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  songs,
  searchQuery,
  setSearchQuery,
  playlists,
  currentSong,
  isPlaying,
  onPlaySong,
  onToggleLike,
  onOpenAddToPlaylist,
  onDeleteSong,
  formatDuration,
  apiUrl,
}) => {
  const filteredSongs = songs.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isLiked = (songId: string) => playlists.liked?.songs?.includes(songId) || false;

  if (filteredSongs.length === 0) {
    return (
      <div className="empty-state">
        <Music size={80} />
        <p>No hay canciones en tu biblioteca</p>
        <button className="link-green">Descargar tu primera canción</button>
      </div>
    );
  }

  return (
    <div>
      <div className="library-header">
        <h2 className="library-title">Tu Biblioteca</h2>
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar canciones..."
            className="search-input"
          />
        </div>
      </div>

      <div className="table-container">
        <table className="songs-table">
          <thead>
            <tr>
              <th style={{ width: '3rem' }}>#</th>
              <th>Título</th>
              <th>Artista</th>
              <th style={{ textAlign: 'right' }}>Duración</th>
              <th style={{ width: '6rem' }}></th>
            </tr>
          </thead>
          <tbody>
            {filteredSongs.map((song, idx) => {
              const isCurrent = currentSong?.id === song.id;
              return (
                <tr key={song.id} className="song-row">
                  <tr>
                    <button onClick={() => onPlaySong(song)} className="icon-btn default">
                      {isCurrent && isPlaying ? (
                        <span className="now-playing">♪</span>
                      ) : (
                        idx + 1
                      )}
                    </button>
                  </tr>
                  <td>
                    <div className="song-title-cell">
                      <div className="song-icon">
                        {song.thumbnail ? (
                          <img 
                            src={`${apiUrl}/thumbnails/${song.thumbnail}`} 
                            alt={song.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Music size={20} />
                        )}
                      </div>
                      <span className={isCurrent ? 'now-playing' : ''}>{song.title}</span>
                    </div>
                  </td>
                  <td>{song.artist}</td>
                  <td style={{ textAlign: 'right' }}>{formatDuration(song.duration)}</td>
                  <td>
                    <div className="actions">
                      <button
                        onClick={() => onToggleLike(song)}
                        className={`icon-btn ${isLiked(song.id) ? 'liked' : 'default'}`}
                      >
                        <Heart size={18} fill={isLiked(song.id) ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        onClick={() => onOpenAddToPlaylist(song)}
                        className="icon-btn default"
                      >
                        <Plus size={18} />
                      </button>
                      <button
                        onClick={() => onDeleteSong(song.id)}
                        className="icon-btn danger"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};