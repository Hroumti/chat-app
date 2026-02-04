package main

import (
	"encoding/json"
	"time"
)


type Hub struct{
	clients map [*Client]bool
	broadcast chan []byte
	register chan *Client
	unregister chan *Client
	history []ChatMessage
	activeUsers map[string]bool
}

func NewHub() *Hub{
	return &Hub{
		broadcast: make(chan []byte),
		register: make(chan *Client),
		unregister: make(chan *Client),
		clients: make(map[*Client]bool),
		activeUsers: make(map[string]bool),
	}
}

func (h *Hub) Run(){
	for{
		select{
		case client:=<-h.register:
			h.clients[client]=true

			if len(h.history)>0{
				historyJSON, err:=json.Marshal(h.history)
				if err == nil {
					client.send <- historyJSON
				}
			}
			
			// Only send join message if user is not already active
			if !h.activeUsers[client.username] {
				h.activeUsers[client.username] = true
				sysMsg:=ChatMessage{
					Sender: "System",
					Content: client.username + " has joined the chat",
					TimeStamp: time.Now().Format(time.RFC3339),
				}
				msgBytes, _ := json.Marshal(sysMsg)
				
				go func() {
					h.broadcast <- msgBytes
				}()
			}
		case client:=<-h.unregister:
			if _,ok:=h.clients[client]; ok{
				delete(h.clients, client)
				close(client.send)
				
				// Check if this was the last connection for this user
				userStillConnected := false
				for c := range h.clients {
					if c.username == client.username {
						userStillConnected = true
						break
					}
				}
				
				// Only remove from activeUsers if no connections remain
				if !userStillConnected {
					delete(h.activeUsers, client.username)
				}
			}
		case message:=<-h.broadcast:
			var msg ChatMessage
			if err:= json.Unmarshal(message, &msg); err==nil{
				// Don't save system messages to history
				if msg.Sender != "System" {
					h.history = append(h.history, msg)
					if len(h.history)>50{
						h.history = h.history[1:]
					}
				}
			}
			for client:= range h.clients{
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(h.clients, client)
				}
			}
		}
	}
}