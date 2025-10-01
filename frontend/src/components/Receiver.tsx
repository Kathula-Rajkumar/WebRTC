import { useEffect, useRef } from "react";

export function Receiver() {
  const pcRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "identify-as-receiver" }));
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "offer") {
        const pc = new RTCPeerConnection();
        pcRef.current = pc;

        await pc.setRemoteDescription(message.sdp);

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.send(
              JSON.stringify({
                type: "ice-candidate",
                candidate: event.candidate,
              })
            );
          }
        };

        pc.ontrack = (event) => {
          const video = document.createElement("video");
          video.autoplay = true;
          video.muted = true; // prevent autoplay block
          video.playsInline = true;
          document.body.appendChild(video);
          video.srcObject = event.streams[0];
          video.play().catch((err) => console.log("Autoplay error:", err));
        };

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.send(
          JSON.stringify({ type: "create-answer", sdp: pc.localDescription })
        );
      }

      else if (message.type === "ice-candidate" && pcRef.current) {
        await pcRef.current.addIceCandidate(message.candidate);
      }
    };
  }, []);

  return <div>Receiver</div>;
}
