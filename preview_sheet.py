import functools
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "out" / "preview"
OUT_DIR.mkdir(parents=True, exist_ok=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


SAMPLE_TIMES = [
    1.5, 4.8, 8.2, 11.0, 13.6, 17.0, 19.2, 22.4,
    25.8, 29.0, 32.0, 34.6, 37.8, 42.8, 46.2, 52.2,
    58.8, 63.0, 65.4, 68.0, 71.2, 73.6, 75.2, 78.2,
]


def main() -> None:
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    try:
        with sync_playwright() as p:
            kwargs = {
                "headless": True,
                "args": ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"],
            }
            if sys.platform == "win32":
                kwargs["channel"] = "chrome"
            browser = p.chromium.launch(**kwargs)
            page = browser.new_page(viewport={"width": 720, "height": 1280}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/index.html")
            page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=30000)

            t0 = time.perf_counter()
            for idx, sec in enumerate(SAMPLE_TIMES):
                frame = int(round(sec * 30))
                page.evaluate(f"window.__RENDER_FRAME__({frame})")
                page.screenshot(path=str(OUT_DIR / f"f_{idx:02d}_{sec:04.1f}s.png"), type="png")

            dt = time.perf_counter() - t0
            print(f"Captured 24 preview keyframes in {dt:.2f}s. Errors: {errors}")
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    main()
