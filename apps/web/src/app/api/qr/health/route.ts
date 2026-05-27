import { NextResponse } from "next/server";
import { defaultDesignerState, scoreQrHealth } from "@qr/utils";

export async function GET() {
  return NextResponse.json(scoreQrHealth(defaultDesignerState, 220));
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    payloadLength?: number;
    design?: Partial<typeof defaultDesignerState>;
  };

  return NextResponse.json(
    scoreQrHealth(
      {
        ...defaultDesignerState,
        ...body.design,
      },
      body.payloadLength ?? 220,
    ),
  );
}
