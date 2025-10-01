"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const wss = new ws_1.WebSocketServer({ port: 8080 });
let senderSocket = null;
let receiverSocket = null;
wss.on("connection", (ws) => {
    ws.on("message", (data) => {
        const message = JSON.parse(data.toString());
        if (message.type === "identify-as-sender") {
            console.log("Sender set");
            senderSocket = ws;
        }
        else if (message.type === "identify-as-receiver") {
            console.log("Receiver set");
            receiverSocket = ws;
        }
        else if (message.type === "create-offer") {
            console.log("Offer received");
            receiverSocket === null || receiverSocket === void 0 ? void 0 : receiverSocket.send(JSON.stringify({ type: "offer", sdp: message.sdp }));
        }
        else if (message.type === "create-answer") {
            console.log("Answer received");
            senderSocket === null || senderSocket === void 0 ? void 0 : senderSocket.send(JSON.stringify({ type: "answer", sdp: message.sdp }));
        }
        else if (message.type === "ice-candidate") {
            if (ws === senderSocket) {
                receiverSocket === null || receiverSocket === void 0 ? void 0 : receiverSocket.send(JSON.stringify({ type: "ice-candidate", candidate: message.candidate }));
            }
            else if (ws === receiverSocket) {
                senderSocket === null || senderSocket === void 0 ? void 0 : senderSocket.send(JSON.stringify({ type: "ice-candidate", candidate: message.candidate }));
            }
        }
    });
});
