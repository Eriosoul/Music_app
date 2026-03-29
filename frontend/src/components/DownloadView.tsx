import React from 'react';
import { Download, Loader2 } from 'lucide-react';

interface DownloadViewProps {
  url: string;
  setUrl: (url: string) => void;
  loading: boolean;
  status: string;
  onDownload: (e: React.FormEvent) => void;
}

export const DownloadView: React.FC<DownloadViewProps> = ({
  url,
  setUrl,
  loading,
  status,
  onDownload,
}) => {
  const getStatusClass = () => {
    if (status.includes('✓')) return 'success';
    if (status.includes('✗')) return 'error';
    if (status) return 'info';
    return '';
  };

  return (
    <div className="download-container">
      <div className="hero">
        <h2>Descargar música</h2>
        <p>Pega una URL de YouTube para añadirla a tu biblioteca</p>
      </div>

      <form onSubmit={onDownload} className="download-form">
        <div className="input-group">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="url-input"
          />
          <button type="submit" disabled={loading || !url} className="submit-btn">
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
            {loading ? 'Descargando...' : 'Descargar'}
          </button>
        </div>

        {status && (
          <div className={`status ${getStatusClass()}`}>
            {status}
          </div>
        )}

        <div className="info-card">
          <h3>💡 Información</h3>
          <ul>
            <li>Descarga audio en alta calidad (M4A/MP3)</li>
            <li>Las miniaturas se guardan automáticamente</li>
            <li>Las canciones se guardan en "Me gusta" automáticamente</li>
            <li>Crea playlists personalizadas desde la biblioteca</li>
          </ul>
        </div>
      </form>
    </div>
  );
};