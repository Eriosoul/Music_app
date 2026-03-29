import React from 'react';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  name: string;
  description: string;
  onNameChange: (val: string) => void;
  onDescChange: (val: string) => void;
  onCreate: () => void;
  onClose: () => void;
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  isOpen,
  name,
  description,
  onNameChange,
  onDescChange,
  onCreate,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Crear playlist</h3>
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Nombre de la playlist"
          autoFocus
        />
        <textarea
          value={description}
          onChange={(e) => onDescChange(e.target.value)}
          placeholder="Descripción (opcional)"
        />
        <div className="modal-buttons">
          <button onClick={onClose} className="modal-cancel">Cancelar</button>
          <button onClick={onCreate} disabled={!name.trim()} className="modal-confirm">
            Crear
          </button>
        </div>
      </div>
    </div>
  );
};