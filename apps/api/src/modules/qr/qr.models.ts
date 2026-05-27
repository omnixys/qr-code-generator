import { Field, ID, InputType, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import { qrTypeValues, type QrType } from "@qr/utils";

export enum DynamicQrStatus {
  Live = "live",
  Paused = "paused",
  Scheduled = "scheduled",
  Expired = "expired",
}

registerEnumType(DynamicQrStatus, {
  name: "DynamicQrStatus",
});

@ObjectType()
export class DynamicQr {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  shortUrl!: string;

  @Field(() => DynamicQrStatus)
  status!: DynamicQrStatus;

  @Field(() => Int)
  version!: number;

  @Field(() => Int)
  scans!: number;

  @Field()
  createdAt!: Date;
}

@InputType()
export class CreateDynamicQrInput {
  @Field()
  title!: string;

  @Field()
  destination!: string;

  @Field()
  type!: QrType;

  @Field({ nullable: true })
  password?: string;

  @Field(() => Int, { nullable: true })
  maxScans?: number;
}

@ObjectType()
export class WorkspaceDashboard {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field(() => Int)
  scansToday!: number;

  @Field(() => [DynamicQr])
  campaigns!: DynamicQr[];
}

export function isSupportedQrType(value: string): value is QrType {
  return qrTypeValues.includes(value as QrType);
}
