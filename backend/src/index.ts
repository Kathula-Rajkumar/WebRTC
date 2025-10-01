import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

let senderSocket: WebSocket | null = null;
let receiverSocket: WebSocket | null = null;

wss.on("connection", (ws) => {
  ws.on("message", (data: any) => {
    const message = JSON.parse(data.toString());

    if (message.type === "identify-as-sender") {
      console.log("Sender set");
      senderSocket = ws;

    } else if (message.type === "identify-as-receiver") {
      console.log("Receiver set");
      receiverSocket = ws;

    } else if (message.type === "create-offer") {
      console.log("Offer received");
      receiverSocket?.send(JSON.stringify({ type: "offer", sdp: message.sdp }));

    } else if (message.type === "create-answer") {
      console.log("Answer received");
      senderSocket?.send(JSON.stringify({ type: "answer", sdp: message.sdp }));

    } else if (message.type === "ice-candidate") {
      if (ws === senderSocket) {
        receiverSocket?.send(JSON.stringify({ type: "ice-candidate", candidate: message.candidate }));
      } else if (ws === receiverSocket) {
        senderSocket?.send(JSON.stringify({ type: "ice-candidate", candidate: message.candidate }));
      }
    }
  });
});
