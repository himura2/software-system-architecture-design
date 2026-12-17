"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createScheduleServer = createScheduleServer;
const node_http_1 = require("node:http");
async function readJson(req) {
    const chunks = [];
    for await (const chunk of req)
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
function send(res, status, body) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
}
function createScheduleServer(service) {
    return (0, node_http_1.createServer)(async (req, res) => {
        const match = req.url?.match(/^\/talks\/([^/]+)\/schedule$/);
        if (req.method !== "POST" || !match) {
            send(res, 404, { message: "Not found" });
            return;
        }
        try {
            const body = await readJson(req);
            if (!body.organizerId || !body.roomId || !body.startAt || !body.endAt) {
                send(res, 400, { message: "organizerId, roomId, startAt and endAt are required" });
                return;
            }
            const result = await service.changeSchedule(match[1], body.organizerId, body.roomId, new Date(body.startAt), new Date(body.endAt));
            if (!result.ok) {
                send(res, result.status, { message: result.message });
                return;
            }
            send(res, 200, { talk: result.talk });
        }
        catch (error) {
            console.error("Schedule change error:", error);
            send(res, 500, { message: "Internal server error" });
        }
    });
}
