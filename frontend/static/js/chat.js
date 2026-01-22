class ChatApp {
    constructor() {
        this.username = null;
        this.room_id = null;
        this.room_name = null;
        this.ws = null;
        this.base_url = window.location.origin;
        this.init_ui();
    }

    init_ui() {
        document.getElementById("join-btn").addEventListener("click", () => this.handle_join());
        document.getElementById("leave-btn").addEventListener("click", () => this.handle_leave());
        document.getElementById("send-btn").addEventListener("click", () => this.send_message());
        
        document.getElementById("message-input").addEventListener("keypress", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                this.send_message();
            }
        });

        document.getElementById("room-input").addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                this.handle_join();
            }
        });

        this.load_rooms();
    }

    async load_rooms() {
        try {
            const response = await fetch(`${this.base_url}/api/rooms`);
            if (!response.ok) return;
            
            const rooms = await response.json();
            const rooms_list = document.getElementById("rooms-list");
            rooms_list.innerHTML = "";

            if (rooms.length === 0) {
                rooms_list.innerHTML = '<div class="info-message">No rooms yet</div>';
                return;
            }

            rooms.forEach(room => {
                const room_el = document.createElement("div");
                room_el.className = "room-item";
                room_el.textContent = room.name;
                room_el.addEventListener("click", () => {
                    document.getElementById("room-input").value = room.name;
                });
                rooms_list.appendChild(room_el);
            });
        } catch (error) {
            console.error("Error loading rooms:", error);
        }
    }

    async handle_join() {
        const username = document.getElementById("username-input").value.trim();
        const room_name = document.getElementById("room-input").value.trim();

        if (!username) {
            this.show_error("Please enter your name");
            return;
        }

        if (!room_name) {
            this.show_error("Please enter a room name");
            return;
        }

        this.username = username;

        try {
            const response = await fetch(`${this.base_url}/api/rooms`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: room_name })
            }).catch(() => null);

            let room = null;
            if (response && response.ok) {
                room = await response.json();
            } else {
                const list_response = await fetch(`${this.base_url}/api/rooms?limit=1000`);
                const rooms = await list_response.json();
                room = rooms.find(r => r.name === room_name);
            }

            if (!room) {
                this.show_error("Failed to join room");
                return;
            }

            this.room_id = room.id;
            this.room_name = room.name;
            this.switch_to_chat();
            this.load_messages();
            this.connect_websocket();
        } catch (error) {
            console.error("Error joining room:", error);
            this.show_error("Error joining room");
        }
    }

    async load_messages() {
        try {
            const response = await fetch(`${this.base_url}/api/rooms/${this.room_id}`);
            if (!response.ok) return;

            const room = await response.json();
            const container = document.getElementById("messages-container");
            container.innerHTML = "";

            if (room.messages.length === 0) {
                container.innerHTML = '<div class="info-message">No messages yet. Start the conversation!</div>';
                return;
            }

            room.messages.forEach(msg => {
                this.add_message_to_ui(msg.username, msg.content, msg.username === this.username);
            });

            this.scroll_to_bottom();
        } catch (error) {
            console.error("Error loading messages:", error);
        }
    }

    connect_websocket() {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const ws_url = `${protocol}//${window.location.host}/api/rooms/ws/${this.room_id}`;
        
        this.ws = new WebSocket(ws_url);

        this.ws.onopen = () => {
            console.log("WebSocket connected");
        };

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            
            if (data.type === "message") {
                this.add_message_to_ui(data.username, data.content, data.username === this.username);
            }
            
            if (data.active_users !== undefined) {
                document.getElementById("active-users-count").textContent = `${data.active_users} ${data.active_users === 1 ? "user" : "users"}`;
            }
        };

        this.ws.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        this.ws.onclose = () => {
            console.log("WebSocket disconnected");
        };
    }

    send_message() {
        const input = document.getElementById("message-input");
        const content = input.value.trim();

        if (!content) return;

        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            this.show_error("Connection lost. Please refresh the page.");
            return;
        }

        this.ws.send(JSON.stringify({
            username: this.username,
            content: content
        }));

        input.value = "";
        input.focus();
    }

    add_message_to_ui(username, content, is_own) {
        const container = document.getElementById("messages-container");
        
        if (container.querySelector(".info-message")) {
            container.innerHTML = "";
        }

        const message_el = document.createElement("div");
        message_el.className = `message ${is_own ? "own" : "other"}`;

        const user_el = document.createElement("div");
        user_el.className = "message-user";
        user_el.textContent = username;

        const content_el = document.createElement("div");
        content_el.className = "message-content";
        content_el.textContent = content;

        message_el.appendChild(user_el);
        message_el.appendChild(content_el);
        container.appendChild(message_el);

        this.scroll_to_bottom();
    }

    scroll_to_bottom() {
        const container = document.getElementById("messages-container");
        container.scrollTop = container.scrollHeight;
    }

    switch_to_chat() {
        document.getElementById("room-name-display").textContent = this.room_name;
        document.getElementById("room-selector").classList.add("hidden");
        document.getElementById("chat-screen").classList.remove("hidden");
        document.getElementById("message-input").focus();
    }

    switch_to_room_selector() {
        document.getElementById("room-selector").classList.remove("hidden");
        document.getElementById("chat-screen").classList.add("hidden");
        document.getElementById("username-input").value = "";
        document.getElementById("room-input").value = "";
        this.load_rooms();
    }

    handle_leave() {
        if (this.ws) {
            this.ws.close();
        }
        this.username = null;
        this.room_id = null;
        this.room_name = null;
        this.switch_to_room_selector();
    }

    show_error(message) {
        const error_el = document.createElement("div");
        error_el.className = "error-message";
        error_el.textContent = message;

        const room_selector = document.getElementById("room-selector");
        const existing_errors = room_selector.querySelector(".error-message");
        if (existing_errors) {
            existing_errors.remove();
        }

        room_selector.querySelector(".container").appendChild(error_el);
        setTimeout(() => error_el.remove(), 4000);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new ChatApp();
});
