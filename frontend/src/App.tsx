import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DownloadView } from './components/DownloadView';
import { LibraryView } from './components/LibraryView';
import { PlaylistView } from './components/PlaylistView';
import { LikedView } from './components/LikedView';
import { PlayerBar } from './components/PlayerBar';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import './styles/global.css';

export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number;
  filename: string;
  path: string;
  size: number;
  downloaded_at: string;
  thumbnail?: string | null;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  songs: string[];
  songs_data?: Song[];
  created_at: string;
  is_default?: boolean;
}

export interface PlaylistMap {
  [key: string]: Playlist;
}

type View = 'download' | 'library' | 'playlist' | 'liked';

function formatDuration(seconds: number): string {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const API_URL = 'http://localhost:8000';

function App() {
  const [view, setView] = useState<View>('download');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<PlaylistMap>({});
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Player
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  const fetchData = async () => {
    try {
      const [songsRes, playlistsRes] = await Promise.all([
        fetch(`${API_URL}/songs`),
        fetch(`${API_URL}/playlists`),
      ]);
      setSongs(await songsRes.json());
      setPlaylists(await playlistsRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const playSong = (song: Song) => {
    if (currentSong?.id === song.id) {
      setIsPlaying(!isPlaying);
      return;
    }
    setCurrentSong(song);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const playNext = () => {
    if (!currentSong) return;
    const idx = songs.findIndex(s => s.id === currentSong.id);
    const next = songs[idx + 1] || songs[0];
    if (next) playSong(next);
  };

  const playPrev = () => {
    if (!currentSong) return;
    const idx = songs.findIndex(s => s.id === currentSong.id);
    const prev = songs[idx - 1] || songs[songs.length - 1];
    if (prev) playSong(prev);
  };

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setLoading(true);
    setStatus('Descargando...');
    try {
      const res = await fetch(`${API_URL}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus(`✓ Descargado: ${data.song.title}`);
        setUrl('');
        fetchData();
        if (songs.length === 0) {
          await addToPlaylist('liked', data.song.id);
        }
      } else {
        setStatus(`✗ Error: ${data.detail || 'Desconocido'}`);
      }
    } catch {
      setStatus('✗ Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const createPlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    try {
      await fetch(`${API_URL}/playlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newPlaylistName, description: newPlaylistDesc }),
      });
      setNewPlaylistName('');
      setNewPlaylistDesc('');
      setShowCreateModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const addToPlaylist = async (playlistId: string, songId: string) => {
    try {
      await fetch(`${API_URL}/playlists/${playlistId}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song_name: songId }),
      });
      fetchData();
      if (selectedPlaylist?.id === playlistId) loadPlaylist(playlistId);
    } catch (err) {
      console.error(err);
    }
  };

  const removeFromPlaylist = async (playlistId: string, songId: string) => {
    try {
      await fetch(`${API_URL}/playlists/${playlistId}/songs/${songId}`, { method: 'DELETE' });
      fetchData();
      if (selectedPlaylist?.id === playlistId) loadPlaylist(playlistId);
    } catch (err) {
      console.error(err);
    }
  };

  const deletePlaylist = async (id: string) => {
    if (!confirm('¿Eliminar esta playlist?')) return;
    try {
      await fetch(`${API_URL}/playlists/${id}`, { method: 'DELETE' });
      fetchData();
      if (selectedPlaylist?.id === id) {
        setSelectedPlaylist(null);
        setView('library');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadPlaylist = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/playlists/${id}`);
      const pl = await res.json();
      setSelectedPlaylist(pl);
      setView('playlist');
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSong = async (id: string) => {
    if (!confirm('¿Eliminar esta canción permanentemente?')) return;
    try {
      await fetch(`${API_URL}/songs/${id}`, { method: 'DELETE' });
      if (currentSong?.id === id) {
        setCurrentSong(null);
        setIsPlaying(false);
      }
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleLike = async (song: Song) => {
    const liked = playlists.liked?.songs?.includes(song.id);
    if (liked) {
      await removeFromPlaylist('liked', song.id);
    } else {
      await addToPlaylist('liked', song.id);
    }
  };

  const likedSongs = songs.filter(s => playlists.liked?.songs?.includes(s.id));

  return (
    <div className="app-container">
      <Sidebar
        view={view}
        setView={setView}
        playlists={playlists}
        selectedPlaylist={selectedPlaylist}
        loadPlaylist={loadPlaylist}
        openCreatePlaylist={() => setShowCreateModal(true)}
        likedCount={likedSongs.length}
      />

      <main className="main-content">
        {view === 'download' && (
          <DownloadView
            url={url}
            setUrl={setUrl}
            loading={loading}
            status={status}
            onDownload={handleDownload}
          />
        )}
        {view === 'library' && (
          <LibraryView
            songs={songs}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            playlists={playlists}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={playSong}
            onToggleLike={toggleLike}
            onOpenAddToPlaylist={setSongToAdd}
            onDeleteSong={deleteSong}
            formatDuration={formatDuration}
            apiUrl={API_URL}
          />
        )}
        {view === 'playlist' && selectedPlaylist && (
          <PlaylistView
            playlist={selectedPlaylist}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={playSong}
            onRemoveFromPlaylist={removeFromPlaylist}
            onDeletePlaylist={deletePlaylist}
            formatDuration={formatDuration}
            apiUrl={API_URL}
          />
        )}
        {view === 'liked' && (
          <LikedView
            songs={likedSongs}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={playSong}
            onRemoveFromLiked={(id) => removeFromPlaylist('liked', id)}
            formatDuration={formatDuration}
            apiUrl={API_URL}
          />
        )}
      </main>

      <PlayerBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        volume={volume}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onPrev={playPrev}
        onNext={playNext}
        onVolumeChange={setVolume}
        onTimeUpdate={setCurrentTime}
        onEnded={playNext}
        playlists={playlists}
        onToggleLike={toggleLike}
        formatDuration={formatDuration}
        apiUrl={API_URL}
      />

      <CreatePlaylistModal
        isOpen={showCreateModal}
        name={newPlaylistName}
        description={newPlaylistDesc}
        onNameChange={setNewPlaylistName}
        onDescChange={setNewPlaylistDesc}
        onCreate={createPlaylist}
        onClose={() => setShowCreateModal(false)}
      />

      <AddToPlaylistModal
        isOpen={!!songToAdd}
        song={songToAdd}
        playlists={playlists}
        onAdd={addToPlaylist}
        onClose={() => setSongToAdd(null)}
      />
    </div>
  );
}

export default App;