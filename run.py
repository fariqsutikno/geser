#!/usr/bin/env python3
"""Start the local Geser server if it isn't running, then open its window."""
import shutil
import socket
import subprocess
import sys
import time
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

FOLDER = Path(__file__).resolve().parent
PORT = 4180
ALAMAT = f"http://localhost:{PORT}/"
BATAS_TUNGGU_DETIK = 5


class TanpaCache(SimpleHTTPRequestHandler):
    # Without this the browser can keep showing an old version after an update.
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *_):
        pass


def is_nyala():
    with socket.socket() as s:
        return s.connect_ex(("127.0.0.1", PORT)) == 0


def layani():
    ThreadingHTTPServer(("127.0.0.1", PORT), partial(TanpaCache, directory=FOLDER)).serve_forever()


def buka():
    if not is_nyala():
        subprocess.Popen([sys.executable, __file__, "server"], start_new_session=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        batas = time.monotonic() + BATAS_TUNGGU_DETIK
        while not is_nyala():
            if time.monotonic() > batas:
                sys.exit(f"The Geser server didn't start on port {PORT}.")
            time.sleep(0.1)
    browser = next(filter(None, map(shutil.which, ["brave-browser", "google-chrome", "chromium"])), None)
    if browser:
        subprocess.Popen([browser, f"--app={ALAMAT}"], start_new_session=True)
    else:
        webbrowser.open(ALAMAT)


if __name__ == "__main__":
    layani() if sys.argv[1:] == ["server"] else buka()
