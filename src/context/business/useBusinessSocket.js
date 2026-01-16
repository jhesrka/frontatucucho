import { useEffect, useState } from "react";
import io from "socket.io-client";
import { useAuthBusiness } from "./AuthBusiness";

// Use environment variable or default to localhost
const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

let socket;

export const useBusinessSocket = () => {
    const { token, currentBusiness } = useAuthBusiness();
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!token || !currentBusiness) return;

        // Initialize socket if not exists or disconnected
        if (!socket) {
            socket = io(SOCKET_URL, {
                extraHeaders: {
                    authentication: token
                }
            });
        }

        socket.on("connect", () => {
            console.log("Business Socket Connected");
            setIsConnected(true);
            // Join business room
            socket.emit("join_business", currentBusiness.id);
        });

        socket.on("disconnect", () => {
            console.log("Business Socket Disconnected");
            setIsConnected(false);
        });

        return () => {
            // Optional: Don't disconnect global socket on unmount to avoid frequent reconnects
            // But remove listeners if needed at component level
            if (socket) {
                socket.off("connect");
                socket.off("disconnect");
            }
        };
    }, [token, currentBusiness]);

    return { socket, isConnected };
};
