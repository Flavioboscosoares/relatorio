import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_PDF = path.join(ROOT_DIR, "pdf", "relatorio-decom-57-legislatura.pdf");
const IMGS_DIR = path.join(ROOT_DIR, "imagens");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2"
};

function findBrowserExecutable() {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Nenhum navegador Chromium/Edge encontrado para gerar o PDF.");
}

function optimizeLargeImages(tempImgDir) {
  if (!fs.existsSync(IMGS_DIR)) return;
  const files = fs.readdirSync(IMGS_DIR).filter((f) => /\.(jpe?g|png)$/i.test(f));
  const largeFiles = files.filter((f) => fs.statSync(path.join(IMGS_DIR, f)).size > 280 * 1024);
  if (largeFiles.length === 0) return;

  const psScript = `
Add-Type -AssemblyName System.Drawing
$srcDir = '${IMGS_DIR.replace(/'/g, "''")}'
$dstDir = '${tempImgDir.replace(/'/g, "''")}'
$maxW = 1600
$quality = 82L
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)

$names = @(${largeFiles.map((f) => `'${f.replace(/'/g, "''")}'`).join(", ")})
foreach ($name in $names) {
  $srcPath = Join-Path $srcDir $name
  $dstPath = Join-Path $dstDir $name
  $img = [System.Drawing.Image]::FromFile($srcPath)
  try {
    if ($img.PropertyIdList -contains 0x0112) {
      $ori = [BitConverter]::ToUInt16($img.GetPropertyItem(0x0112).Value, 0)
      switch ($ori) {
        2 { $img.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX) }
        3 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
        4 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipX) }
        5 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipX) }
        6 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
        7 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipX) }
        8 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
      }
    }
    $w = $img.Width
    $h = $img.Height
    if ($w -gt $maxW) {
      $newW = $maxW
      $newH = [int][Math]::Round($h * ($maxW / [double]$w))
    } else {
      $newW = $w
      $newH = $h
    }
    $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
    $bmp.SetResolution(96, 96)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($img, 0, 0, $newW, $newH)
    $g.Dispose()
    $bmp.Save($dstPath, $jpegCodec, $encParams)
    $bmp.Dispose()
  } finally {
    $img.Dispose()
  }
}
`;

  const res = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", psScript], {
    encoding: "utf8"
  });
  if (res.status !== 0) {
    throw new Error(`Falha ao otimizar imagens temporárias: ${res.stderr || res.stdout}`);
  }
}

function startStaticServer(tempImgDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
        if (reqPath === "/print-edition.html") {
          let html = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
          html = html.replace(
            "</head>",
            '  <link rel="stylesheet" href="/pdf/print.css">\n</head>'
          );
          html = html.replace(
            "</body>",
            '  <script defer src="/pdf/print-prep.js"></script>\n</body>'
          );
          res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] });
          res.end(html);
          return;
        }

        if (reqPath.startsWith("/imagens/")) {
          const fileName = path.basename(reqPath);
          const optPath = path.join(tempImgDir, fileName);
          if (fs.existsSync(optPath)) {
            res.writeHead(200, { "Content-Type": "image/jpeg" });
            fs.createReadStream(optPath).pipe(res);
            return;
          }
        }

        const rel = reqPath.replace(/^\/+/, "");
        const abs = path.resolve(ROOT_DIR, rel);
        if (!abs.startsWith(ROOT_DIR) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }

        const ext = path.extname(abs).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(abs).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function launchBrowser(browserPath, userDataDir) {
  return new Promise((resolve, reject) => {
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank"
    ];

    const proc = spawn(browserPath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderrBuf = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        proc.kill();
        reject(new Error("Timeout aguardando DevTools do navegador headless."));
      }
    }, 15000);

    proc.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString("utf8");
      const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderrBuf);
      if (match && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ proc, browserWsUrl: match[1] });
      }
    });

    proc.on("exit", (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Navegador encerrou prematuramente (código ${code}): ${stderrBuf}`));
      }
    });
  });
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", (err) => reject(err));
      this.ws.addEventListener("message", (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch (_) {}
  }
}

async function main() {
  const browserPath = findBrowserExecutable();
  const tempImgDir = fs.mkdtempSync(path.join(os.tmpdir(), "relatorio-pdf-img-"));
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "relatorio-edge-prof-"));

  let server;
  let proc;
  let cdp;

  try {
    console.log("1. Otimizando cópias temporárias das imagens grandes para o PDF...");
    optimizeLargeImages(tempImgDir);

    console.log("2. Iniciando servidor local temporário...");
    const srv = await startStaticServer(tempImgDir);
    server = srv.server;
    const baseUrl = `http://127.0.0.1:${srv.port}`;

    console.log("3. Abrindo Microsoft Edge headless...");
    const launched = await launchBrowser(browserPath, userDataDir);
    proc = launched.proc;

    const parsedWs = new URL(launched.browserWsUrl);
    const listRes = await fetch(`http://127.0.0.1:${parsedWs.port}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error("Não foi possível localizar target de página no Edge DevTools.");
    }

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setEmulatedMedia", { media: "print" });

    console.log("4. Carregando edição paginada e renderizando todos os gráficos...");
    await cdp.send("Page.navigate", { url: `${baseUrl}/print-edition.html` });

    const deadline = Date.now() + 30000;
    let ready = false;
    while (Date.now() < deadline) {
      const evalRes = await cdp.send("Runtime.evaluate", {
        expression: "JSON.stringify({ ready: Boolean(window.__PDF_READY__), err: window.__PDF_ERROR__ || null })",
        returnByValue: true
      });
      const state = JSON.parse(evalRes.result.value);
      if (state.err) throw new Error(`Erro no preparo do PDF: ${state.err}`);
      if (state.ready) {
        ready = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    if (!ready) {
      throw new Error("Timeout aguardando window.__PDF_READY__.");
    }

    console.log("5. Exportando PDF em A4 Retrato...");
    const pdfRes = await cdp.send("Page.printToPDF", {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false
    });

    const pdfBuf = Buffer.from(pdfRes.data, "base64");
    fs.mkdirSync(path.dirname(OUTPUT_PDF), { recursive: true });
    fs.writeFileSync(OUTPUT_PDF, pdfBuf);

    const pdfText = pdfBuf.toString("latin1");
    const pageMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
    const sizeMb = (pdfBuf.length / (1024 * 1024)).toFixed(2);
    console.log(`PDF gerado com sucesso: ${OUTPUT_PDF}`);
    console.log(`Tamanho: ${sizeMb} MB | Páginas detectadas: ${pageMatches.length}`);

    try {
      await cdp.send("Browser.close");
    } catch (_) {}
  } finally {
    if (cdp) cdp.close();
    if (proc && proc.exitCode === null) {
      try {
        proc.kill();
      } catch (_) {}
      await new Promise((resolve) => {
        proc.once("exit", resolve);
        setTimeout(resolve, 2000);
      });
    }
    if (server) {
      server.close();
    }
    try {
      fs.rmSync(tempImgDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (_) {}
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (_) {}
  }
}

main().catch((err) => {
  console.error("Erro ao gerar PDF:", err);
  process.exit(1);
});
