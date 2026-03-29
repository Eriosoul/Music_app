import React from 'react';
import { Download, ListMusic, Heart, Plus, Folder } from 'lucide-react';

interface SidebarProps {
  view: 'download' | 'library' | 'playlist' | 'liked';
  setView: (view: 'download' | 'library' | 'playlist' | 'liked') => void;
  playlists: Record<string, any>;
  selectedPlaylist: any;
  loadPlaylist: (id: string) => void;
  openCreatePlaylist: () => void;
  likedCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  view,
  setView,
  playlists,
  selectedPlaylist,
  loadPlaylist,
  openCreatePlaylist,
  likedCount,
}) => {
  return (
    <aside className="sidebar">
      <div className="logo">
        <h1>
          <div className="logo-icon">
            <ListMusic size={18} />
          </div>
          MusicApp
        </h1>
      </div>

      <button
        onClick={() => setView('download')}
        className={`nav-item ${view === 'download' ? 'active' : ''}`}
      >
        <Download size={24} />
        Descargar
      </button>

      <button
        onClick={() => setView('library')}
        className={`nav-item ${view === 'library' ? 'active' : ''}`}
      >
        <ListMusic size={24} />
        Tu Biblioteca
      </button>

      <button
        onClick={() => setView('liked')}
        className={`nav-item ${view === 'liked' ? 'active' : ''}`}
      >
        <Heart size={24} />
        Me gusta
        {likedCount > 0 && <span className="badge">{likedCount}</span>}
      </button>

      <div className="divider" />

      <div className="playlists-header">
        <span>Playlists</span>
        <button onClick={openCreatePlaylist} className="icon-btn default">
          <Plus size={20} />
        </button>
      </div>

      <div className="playlist-list">
        {Object.values(playlists)
          .filter((pl: any) => !pl.is_default)
          .map((pl: any) => (
            <button
              key={pl.id}
              onClick={() => loadPlaylist(pl.id)}
              className={`playlist-btn ${selectedPlaylist?.id === pl.id ? 'active' : ''}`}
            >
              {pl.name}
            </button>
          ))}
      </div>

      <button
        className="open-folder"
        onClick={() => alert('Las canciones se guardan en: ' + window.location.origin + '/thumbnails')}
      >
        <Folder size={18} />
        Información de almacenamiento
      </button>
    </aside>
  );
};