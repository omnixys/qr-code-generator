import { Module } from "@nestjs/common";
import { SecurityModule } from "../security/security.module";
import { QrResolver } from "./qr.resolver";
import { QrService } from "./qr.service";

@Module({
  imports: [SecurityModule],
  providers: [QrResolver, QrService],
  exports: [QrService],
})
export class QrModule {}
