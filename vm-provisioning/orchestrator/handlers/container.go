package handlers

import (
	"fmt"
	"github.com/gorilla/websocket"
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"log"
	"net/http"
)

func NewContainerHandler(containers *map[string]*domain.Container) *ContainerHandler {
	return &ContainerHandler{
		containers: containers,
	}
}

type ContainerHandler struct {
	containers *map[string]*domain.Container
}

func (h *ContainerHandler) Handle(w http.ResponseWriter, r *http.Request) {
	userId := r.URL.Query().Get("user")

	// Upgrade the HTTP connection to a WebSocket connection
	upgrader := websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool {
			return true // Allow connections from any origin
		},
	}
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Error upgrading connection:", err)
		return
	}
	defer conn.Close()

	// Connect to the WebSocket server in the container
	container, ok := (*h.containers)[userId]
	if !ok {
		log.Println("Container not found for user: ", userId)
		return
	}
	targetURL := fmt.Sprintf("ws://localhost:%d", container.CodeServerPort)
	targetConn, _, err := websocket.DefaultDialer.Dial(targetURL, nil)
	if err != nil {
		log.Println("Error connecting to target WebSocket:", err)
		return
	}
	defer targetConn.Close()

	// Proxy messages between the client and the container
	go func() {
		for {
			_, msg, err := conn.ReadMessage()
			if err != nil {
				log.Println("Error reading message from client:", err)
				break
			}
			if err := targetConn.WriteMessage(websocket.TextMessage, msg); err != nil {
				log.Println("Error writing message to target WebSocket:", err)
				break
			}
		}
	}()

	for {
		_, msg, err := targetConn.ReadMessage()
		if err != nil {
			log.Println("Error reading message from target WebSocket:", err)
			break
		}
		if err := conn.WriteMessage(websocket.TextMessage, msg); err != nil {
			log.Println("Error writing message to client:", err)
			break
		}
	}
}
