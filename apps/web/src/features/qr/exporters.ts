import QRCode from "qrcode";

export type ExportFormat = "png" | "svg" | "jpg" | "webp" | "pdf";

export type ExportRequest = {
  payload: string;
  foreground: string;
  background: string;
  transparent: boolean;
  errorCorrection: "L" | "M" | "Q" | "H";
};

export async function exportQrAsset(canvas: HTMLCanvasElement, request: ExportRequest, format: ExportFormat) {
  if (format === "svg") {
    const svg = await QRCode.toString(request.payload, {
      type: "svg",
      errorCorrectionLevel: request.errorCorrection,
      color: {
        dark: request.foreground,
        light: request.transparent ? "#00000000" : request.background,
      },
      margin: 2,
    });

    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "auric-qr.svg");
    return;
  }

  if (format === "pdf") {
    const pdf = buildQrPdf(request);
    downloadBlob(new Blob([pdf], { type: "application/pdf" }), "auric-qr.pdf");
    return;
  }

  const mime: Record<Exclude<ExportFormat, "svg" | "pdf">, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    webp: "image/webp",
  };
  const dataUrl = canvas.toDataURL(mime[format], 0.96);
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = `auric-qr.${format}`;
  anchor.click();
}

function buildQrPdf(request: ExportRequest): string {
  const qr = QRCode.create(request.payload, {
    errorCorrectionLevel: request.errorCorrection,
  });
  const modules = qr.modules;
  const size = modules.size;
  const page = 612;
  const qrSize = 420;
  const cell = qrSize / size;
  const offset = (page - qrSize) / 2;
  const bg = hexToUnitRgb(request.background);
  const fg = hexToUnitRgb(request.foreground);

  const commands: string[] = [
    `${bg.join(" ")} rg`,
    `0 0 ${page} ${page} re f`,
    `${fg.join(" ")} rg`,
  ];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules.get(x, y)) {
        const px = offset + x * cell;
        const py = page - offset - (y + 1) * cell;
        commands.push(`${px.toFixed(2)} ${py.toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re f`);
      }
    }
  }

  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page} ${page}] /Contents 4 0 R >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];

  let body = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n`;
  body += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  body += `trailer\n<< /Root 1 0 R /Size ${objects.length + 1} >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return body;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function hexToUnitRgb(hex: string): [string, string, string] {
  const normalized = hex.replace("#", "");
  const values =
    /^[\da-f]{6}$/i.test(normalized)
      ? [normalized.slice(0, 2), normalized.slice(2, 4), normalized.slice(4, 6)].map((item) =>
          Number.parseInt(item, 16),
        )
      : [255, 250, 241];

  return values.map((value) => (value / 255).toFixed(4)) as [string, string, string];
}
