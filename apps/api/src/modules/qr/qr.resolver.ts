import { Args, ID, Mutation, Query, Resolver } from "@nestjs/graphql";
import { CreateDynamicQrInput, DynamicQr, WorkspaceDashboard } from "./qr.models";
import { QrService } from "./qr.service";

@Resolver(() => DynamicQr)
export class QrResolver {
  constructor(private readonly qrService: QrService) {}

  @Query(() => WorkspaceDashboard)
  workspace(@Args("id", { type: () => ID }) id: string) {
    return this.qrService.getWorkspaceDashboard(id);
  }

  @Mutation(() => DynamicQr)
  createDynamicQr(@Args("input") input: CreateDynamicQrInput) {
    return this.qrService.createDynamicQr(input);
  }

  @Mutation(() => DynamicQr)
  pauseQr(@Args("id", { type: () => ID }) id: string) {
    return this.qrService.setStatus(id, "paused");
  }
}
