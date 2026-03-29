from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional
import yt_dlp
import os
import json
import uuid
from pathlib import Path
from datetime import datetime
import requests

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === RUTAS RELATIVAS AL PROYECTO ===
BACKEND_DIR = Path(__file__).parent.absolute()
DATA_DIR = BACKEND_DIR / "data"
DOWNLOADS_DIR = DATA_DIR / "songs"
THUMBNAILS_DIR = DATA_DIR / "thumbnails"
PLAYLISTS_FILE = DATA_DIR / "playlists.json"

# Crear carpetas necesarias
DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
THUMBNAILS_DIR.mkdir(parents=True, exist_ok=True)

# Servir miniaturas como archivos estáticos
app.mount("/thumbnails", StaticFiles(directory=str(THUMBNAILS_DIR)), name="thumbnails")

# Modelos
class DownloadRequest(BaseModel):
    url: str

class PlaylistCreate(BaseModel):
    name: str
    description: Optional[str] = ""

class PlaylistUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class AddToPlaylist(BaseModel):
    song_name: str

# Inicializar playlists si no existe
def init_playlists():
    if not PLAYLISTS_FILE.exists():
        default_playlists = {
            "liked": {
                "id": "liked",
                "name": "Me gusta",
                "description": "Tus canciones favoritas",
                "songs": [],
                "created_at": datetime.now().isoformat(),
                "is_default": True
            }
        }
        save_playlists(default_playlists)
        return default_playlists
    return load_playlists()

def load_playlists():
    try:
        with open(PLAYLISTS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return init_playlists()

def save_playlists(playlists):
    with open(PLAYLISTS_FILE, 'w', encoding='utf-8') as f:
        json.dump(playlists, f, ensure_ascii=False, indent=2)

# Endpoint para descargar música y miniatura
@app.post("/download")
async def download_music(request: DownloadRequest):
    try:
        ydl_opts = {
            'format': 'bestaudio[ext=m4a]/bestaudio/best',
            'outtmpl': str(DOWNLOADS_DIR / '%(title)s.%(ext)s'),
            'noplaylist': True,
            'quiet': True,
            'writethumbnail': True,
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(request.url, download=True)
            filename = ydl.prepare_filename(info)
            
            # Convertir m4a a mp3 si es necesario
            if filename.endswith('.m4a'):
                new_filename = filename.replace('.m4a', '.mp3')
                os.rename(filename, new_filename)
                filename = new_filename
            else:
                ext = Path(filename).suffix
            
            # Descargar miniatura
            thumbnail_url = info.get('thumbnail', '')
            thumbnail_filename = f"{uuid.uuid4()}.jpg"
            thumbnail_path = THUMBNAILS_DIR / thumbnail_filename
            if thumbnail_url:
                try:
                    img_data = requests.get(thumbnail_url).content
                    with open(thumbnail_path, 'wb') as handler:
                        handler.write(img_data)
                except:
                    thumbnail_filename = None
            
            song_data = {
                "id": str(uuid.uuid4()),
                "title": info.get('title', 'Unknown'),
                "artist": info.get('uploader', 'Unknown'),
                "duration": info.get('duration', 0),
                "filename": os.path.basename(filename),
                "path": str(filename),
                "size": os.path.getsize(filename),
                "downloaded_at": datetime.now().isoformat(),
                "thumbnail": thumbnail_filename
            }
            
            # Guardar metadata
            metadata_file = DOWNLOADS_DIR / f"{song_data['id']}.json"
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(song_data, f, ensure_ascii=False)
            
            return {
                "success": True,
                "song": song_data
            }
            
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Obtener todas las canciones
@app.get("/songs")
async def get_all_songs():
    songs = []
    for f in DOWNLOADS_DIR.glob("*.json"):
        try:
            with open(f, 'r', encoding='utf-8') as file:
                song = json.load(file)
                songs.append(song)
        except:
            continue
    return sorted(songs, key=lambda x: x.get('downloaded_at', ''), reverse=True)

@app.get("/songs/{song_id}")
async def get_song(song_id: str):
    metadata_file = DOWNLOADS_DIR / f"{song_id}.json"
    if metadata_file.exists():
        with open(metadata_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    raise HTTPException(status_code=404, detail="Song not found")

@app.delete("/songs/{song_id}")
async def delete_song(song_id: str):
    metadata_file = DOWNLOADS_DIR / f"{song_id}.json"
    if not metadata_file.exists():
        raise HTTPException(status_code=404, detail="Song not found")
    
    with open(metadata_file, 'r', encoding='utf-8') as f:
        song = json.load(f)
    
    # Eliminar archivo de audio
    audio_file = DOWNLOADS_DIR / song['filename']
    if audio_file.exists():
        audio_file.unlink()
    
    # Eliminar metadata
    metadata_file.unlink()
    
    # Eliminar de todas las playlists
    playlists = load_playlists()
    for pl in playlists.values():
        if song_id in pl.get('songs', []):
            pl['songs'].remove(song_id)
    save_playlists(playlists)
    
    return {"success": True}

# Playlists
@app.get("/playlists")
async def get_playlists():
    return load_playlists()

@app.post("/playlists")
async def create_playlist(playlist: PlaylistCreate):
    playlists = load_playlists()
    pl_id = str(uuid.uuid4())
    
    playlists[pl_id] = {
        "id": pl_id,
        "name": playlist.name,
        "description": playlist.description,
        "songs": [],
        "created_at": datetime.now().isoformat(),
        "is_default": False
    }
    
    save_playlists(playlists)
    return playlists[pl_id]

@app.get("/playlists/{playlist_id}")
async def get_playlist(playlist_id: str):
    playlists = load_playlists()
    if playlist_id not in playlists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    pl = playlists[playlist_id].copy()
    full_songs = []
    for song_id in pl.get('songs', []):
        try:
            metadata_file = DOWNLOADS_DIR / f"{song_id}.json"
            if metadata_file.exists():
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    full_songs.append(json.load(f))
        except:
            continue
    pl['songs_data'] = full_songs
    return pl

@app.put("/playlists/{playlist_id}")
async def update_playlist(playlist_id: str, update: PlaylistUpdate):
    playlists = load_playlists()
    if playlist_id not in playlists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    if update.name:
        playlists[playlist_id]['name'] = update.name
    if update.description is not None:
        playlists[playlist_id]['description'] = update.description
    
    save_playlists(playlists)
    return playlists[playlist_id]

@app.delete("/playlists/{playlist_id}")
async def delete_playlist(playlist_id: str):
    playlists = load_playlists()
    if playlist_id not in playlists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    if playlists[playlist_id].get('is_default'):
        raise HTTPException(status_code=400, detail="Cannot delete default playlist")
    
    del playlists[playlist_id]
    save_playlists(playlists)
    return {"success": True}

@app.post("/playlists/{playlist_id}/songs")
async def add_song_to_playlist(playlist_id: str, request: AddToPlaylist):
    playlists = load_playlists()
    if playlist_id not in playlists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    # Verificar que la canción existe
    metadata_file = DOWNLOADS_DIR / f"{request.song_name}.json"
    if not metadata_file.exists():
        found = False
        for f in DOWNLOADS_DIR.glob("*.json"):
            with open(f, 'r', encoding='utf-8') as file:
                song = json.load(file)
                if song['filename'] == request.song_name or song['id'] == request.song_name:
                    request.song_name = song['id']
                    found = True
                    break
        if not found:
            raise HTTPException(status_code=404, detail="Song not found")
    
    if request.song_name not in playlists[playlist_id]['songs']:
        playlists[playlist_id]['songs'].append(request.song_name)
        save_playlists(playlists)
    
    return {"success": True}

@app.delete("/playlists/{playlist_id}/songs/{song_id}")
async def remove_song_from_playlist(playlist_id: str, song_id: str):
    playlists = load_playlists()
    if playlist_id not in playlists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    if song_id in playlists[playlist_id].get('songs', []):
        playlists[playlist_id]['songs'].remove(song_id)
        save_playlists(playlists)
    
    return {"success": True}

# Streaming de audio
@app.get("/stream/{song_id}")
async def stream_song(song_id: str):
    metadata_file = DOWNLOADS_DIR / f"{song_id}.json"
    if not metadata_file.exists():
        raise HTTPException(status_code=404, detail="Song not found")
    
    with open(metadata_file, 'r', encoding='utf-8') as f:
        song = json.load(f)
    
    file_path = DOWNLOADS_DIR / song['filename']
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return FileResponse(
        path=file_path,
        media_type='audio/mpeg',
        filename=song['filename']
    )

# Endpoint para obtener miniatura (opcional, pero el frontend puede usar /thumbnails/{filename})
@app.get("/thumbnail/{filename}")
async def get_thumbnail(filename: str):
    file_path = THUMBNAILS_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    return FileResponse(file_path, media_type="image/jpeg")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)