import sys
from PyQt5.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QHBoxLayout,
    QPushButton, QLabel, QLineEdit, QFileDialog, QListWidget, QProgressBar
)
from PyQt5.QtGui import QFont
from PyQt5.QtCore import Qt, QThread, pyqtSignal
import subprocess

class DownloadThread(QThread):
    progress = pyqtSignal(int)
    finished = pyqtSignal(str)

    def __init__(self, url, path):
        super().__init__()
        self.url = url
        self.path = path
        self.process = None
        self._running = True

    def run(self):
        command = [
            "yt-dlp",
            "-x",
            "--audio-format", "mp3",
            "--newline",
            "-o", f"{self.path}/%(title)s.%(ext)s",
            self.url
        ]

        self.process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)

        for line in self.process.stdout:
            if not self._running:
                break

            if "%" in line:
                try:
                    percent = float(line.strip().split("%" )[0].split()[-1])
                    self.progress.emit(int(percent))
                except:
                    pass

        if self.process:
            self.process.kill()

        self.finished.emit(self.url)

    def stop(self):
        self._running = False
        if self.process:
            self.process.kill()


class MusicApp(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Music App")
        self.setGeometry(200, 200, 900, 500)
        self.init_ui()

    def init_ui(self):
        main_layout = QHBoxLayout()

        # Sidebar
        sidebar = QVBoxLayout()
        self.btn_download = QPushButton("Descargar")
        self.btn_library = QPushButton("Mi Biblioteca")

        sidebar.addWidget(self.btn_download)
        sidebar.addWidget(self.btn_library)
        sidebar.addStretch()

        # Contenido
        self.content = QVBoxLayout()

        self.title = QLabel("Descargar música")
        self.title.setFont(QFont("Arial", 16))

        self.url_input = QLineEdit()
        self.url_input.setPlaceholderText("Pega la URL de YouTube...")

        self.path_label = QLabel("No has seleccionado carpeta")

        self.btn_choose = QPushButton("Elegir carpeta")
        self.btn_download_music = QPushButton("Descargar MP3")
        self.btn_stop = QPushButton("⛔ Detener descarga")

        self.progress_bar = QProgressBar()
        self.progress_bar.setValue(0)

        self.status_label = QLabel("Esperando descarga...")

        self.btn_choose.clicked.connect(self.choose_folder)
        self.btn_download_music.clicked.connect(self.download_music)
        self.btn_stop.clicked.connect(self.stop_download)

        self.content.addWidget(self.title)
        self.content.addWidget(self.url_input)
        self.content.addWidget(self.btn_choose)
        self.content.addWidget(self.path_label)
        self.content.addWidget(self.btn_download_music)
        self.content.addWidget(self.btn_stop)
        self.content.addWidget(self.progress_bar)
        self.content.addWidget(self.status_label)

        # Biblioteca
        self.library_list = QListWidget()
        self.library_list.hide()

        self.content.addWidget(self.library_list)

        # Eventos sidebar
        self.btn_download.clicked.connect(self.show_download)
        self.btn_library.clicked.connect(self.show_library)

        main_layout.addLayout(sidebar, 1)
        main_layout.addLayout(self.content, 4)

        self.setLayout(main_layout)

        self.folder_path = ""
        self.thread = None

    def choose_folder(self):
        folder = QFileDialog.getExistingDirectory(self, "Seleccionar carpeta")
        if folder:
            self.folder_path = folder
            self.path_label.setText(folder)

    def download_music(self):
        url = self.url_input.text()
        if not url or not self.folder_path:
            return

        self.progress_bar.setValue(0)
        self.status_label.setText("Descargando...")

        self.thread = DownloadThread(url, self.folder_path)
        self.thread.progress.connect(self.update_progress)
        self.thread.finished.connect(self.download_finished)
        self.thread.start()

    def stop_download(self):
        if self.thread:
            self.thread.stop()
            self.status_label.setText("Descarga detenida ❌")

    def update_progress(self, value):
        self.progress_bar.setValue(value)

    def download_finished(self, url):
        self.status_label.setText("Descarga finalizada")
        self.library_list.addItem("Descargado: " + url)

    def show_download(self):
        self.title.setText("Descargar música")
        self.url_input.show()
        self.btn_choose.show()
        self.path_label.show()
        self.btn_download_music.show()
        self.btn_stop.show()
        self.progress_bar.show()
        self.status_label.show()
        self.library_list.hide()

    def show_library(self):
        self.title.setText("Mi Biblioteca")
        self.url_input.hide()
        self.btn_choose.hide()
        self.path_label.hide()
        self.btn_download_music.hide()
        self.btn_stop.hide()
        self.progress_bar.hide()
        self.status_label.hide()
        self.library_list.show()


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = MusicApp()
    window.show()
    sys.exit(app.exec_())
