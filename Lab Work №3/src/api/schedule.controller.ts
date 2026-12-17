import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { ScheduleService } from "../application/schedule.service";

interface ChangeScheduleBody {
  organizerId: string;
  roomId: string;
  startAt: string;
  endAt: string;
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createScheduleServer(service: ScheduleService) {
  return createServer(async (req, res) => {
    const match = req.url?.match(/^\/talks\/([^/]+)\/schedule$/);
    if (req.method !== "POST" || !match) {
      send(res, 404, { message: "Not found" });
      return;
    }

    try {
      const body = await readJson(req) as Partial<ChangeScheduleBody>;
      if (!body.organizerId || !body.roomId || !body.startAt || !body.endAt) {
        send(res, 400, { message: "organizerId, roomId, startAt and endAt are required" });
        return;
      }

      const result = await service.changeSchedule(
        match[1],
        body.organizerId,
        body.roomId,
        new Date(body.startAt),
        new Date(body.endAt),
      );

      if (!result.ok) {
        send(res, result.status, { message: result.message });
        return;
      }
      send(res, 200, { talk: result.talk });
} catch (error) {
  console.error("Schedule change error:", error);
  send(res, 500, { message: "Internal server error" });
}
  });
}
