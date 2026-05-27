import { Module } from "@nestjs/common";
import { UrlRiskService } from "./url-risk.service";

@Module({
  providers: [UrlRiskService],
  exports: [UrlRiskService],
})
export class SecurityModule {}
