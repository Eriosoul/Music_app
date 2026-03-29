import React from 'react';
import { PlaylistMap, Song } from '../App';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  song: Song | null;
  playlists: PlaylistMap;
  onAdd: (playlistId: string, songId: string) => void;
  onClose: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  isOpen,
  song,
  playlists,
  onAdd,
  onClose,
}) => {
  if (!isOpen || !song) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Añadir a playlist</h3>
        <div style={{ maxHeight: '16rem', overflowY: 'auto' }}>
          {Object.values(playlists)
            .filter(pl => pl.id !== 'liked')
            .map(pl => (
              <button
                key={pl.id}
                onClick={() => {
                  onAdd(pl.id, song.id);
                  onClose();
                }}
                className="playlist-option"
              >
                {pl.name}
              </button>
            ))}
        </div>
        <button onClick={onClose} className="modal-cancel" style={{ marginTop: '1rem', width: '100%' }}>
          Cancelar
        </button>
      </div>
    </div>
  );
};