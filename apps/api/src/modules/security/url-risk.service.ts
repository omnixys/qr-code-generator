import { Injectable } from "@nestjs/common";

type UrlRiskResult = {
  blocked: boolean;
  score: number;
  reason?: string;
};

@Injectable()
export class UrlRiskService {
  async assessDestination(destination: string): Promise<UrlRiskResult> {
    const normalized = destination.toLowerCase();
    const blockedSignals = ["phishing", "malware", "credential", "wallet-drain"];
    const matched = blockedSignals.find((signal) => normalized.includes(signal));

    if (matched) {
      return {
        blocked: true,
        score: 98,
        reason: `Destination matched ${matched} abuse signal.`,
      };
    }

    return {
      blocked: false,
      score: normalized.startsWith("https://") ? 8 : 24,
    };
  }
}
