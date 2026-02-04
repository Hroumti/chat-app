package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize: 1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {return true},
}

func handleConnections(hub *Hub) http.HandlerFunc{
	return func(w http.ResponseWriter, r *http.Request){
		username:= r.URL.Query().Get("username")
		if(username)==""{
			username = "Anonymous"
		}
		ws, err := upgrader.Upgrade(w, r, nil)	
		if err!=nil {
			fmt.Println(err)
			return
		}

		client:= &Client{
			hub:hub, 
			conn: ws, 
			send: make(chan []byte, 256),
			username: username,
		}
		client.hub.register <- client
		fmt.Println("Client connected!")

		go client.writePump()
		go client.readPump()

}}

func main(){
	hub:=NewHub()
	go hub.Run()
	http.HandleFunc("/ws", handleConnections(hub))
	fmt.Println("Server starting on :8080...")
	if err:= http.ListenAndServe(":8080", nil); err!=nil{
		log.Fatal("Fatal listen and serve error:", err)
	}
}