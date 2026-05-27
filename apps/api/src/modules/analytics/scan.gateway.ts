import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";

type RealtimeServer = {
  emit: (event: string, payload: unknown) => void;
};

@WebSocketGateway({
  namespace: "scans",
  cors: {
    origin: process.env.WEB_ORIGIN?.split(",") ?? ["http://localhost:3000"],
  },
})
export class ScanGateway {
  @WebSocketServer()
  server!: RealtimeServer;

  @SubscribeMessage("scan.recorded")
  publishScan(@MessageBody() event: { qrId: string; country: string; device: string }) {
    this.server.emit("scan.live", {
      ...event,
      occurredAt: new Date().toISOString(),
    });
  }
}
