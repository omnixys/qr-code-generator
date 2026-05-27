import { BadRequestException, Injectable } from "@nestjs/common";
import { buildQrPayload } from "@qr/utils";
import { UrlRiskService } from "../security/url-risk.service";
import { CreateDynamicQrInput, DynamicQrStatus, isSupportedQrType } from "./qr.models";

@Injectable()
export class QrService {
  constructor(private readonly urlRiskService: UrlRiskService) {}

  async getWorkspaceDashboard(id: string) {
    return {
      id,
      name: "Auric Studio",
      scansToday: 18420,
      campaigns: [
        {
          id: "qr_live_01",
          title: "Maison Noire Wedding",
          shortUrl: "https://auric.to/mnw",
          status: DynamicQrStatus.Live,
          version: 12,
          scans: 48218,
          createdAt: new Date("2026-05-01T10:00:00.000Z"),
        },
      ],
    };
  }

  async createDynamicQr(input: CreateDynamicQrInput) {
    if (!isSupportedQrType(input.type)) {
      throw new BadRequestException("Unsupported QR type.");
    }

    const risk = await this.urlRiskService.assessDestination(input.destination);
    if (risk.blocked) {
      throw new BadRequestException(risk.reason);
    }

    const payload = buildQrPayload({
      type: input.type,
      title: input.title,
      destination: input.destination,
      metadata: {},
    });

    return {
      id: `qr_${crypto.randomUUID()}`,
      title: input.title,
      shortUrl: `https://auric.to/${payload.length.toString(36)}${Date.now().toString(36).slice(-4)}`,
      status: DynamicQrStatus.Live,
      version: 1,
      scans: 0,
      createdAt: new Date(),
    };
  }

  async setStatus(id: string, status: "paused" | "live") {
    return {
      id,
      title: "Updated dynamic QR",
      shortUrl: "https://auric.to/update",
      status: status === "paused" ? DynamicQrStatus.Paused : DynamicQrStatus.Live,
      version: 13,
      scans: 48218,
      createdAt: new Date("2026-05-01T10:00:00.000Z"),
    };
  }
}
