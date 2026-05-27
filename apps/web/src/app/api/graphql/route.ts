import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    data: {
      service: "Auric GraphQL gateway",
      status: "ready",
      endpoint: "/api/graphql",
    },
  });
}

export async function POST() {
  return NextResponse.json({
    data: {
      workspace: {
        id: "wrk_auric",
        name: "Auric Studio",
        scansToday: 18420,
        campaigns: [],
      },
    },
  });
}
