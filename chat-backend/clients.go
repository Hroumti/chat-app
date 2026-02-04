package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/gorilla/websocket"
)

type Client struct{
	hub *Hub
	conn *websocket.Conn
	send chan []byte
	username string
}
type ChatMessage struct{
	Sender string `json:"sender"`
	Content string `json:"content"`
	TimeStamp string `json:"timeStamp"`
	
}
func (c *Client) readPump(){
	defer func(){
		c.hub.unregister <-c
		c.conn.Close()
	}()
	for{
		_, byteMsg, err:=c.conn.ReadMessage()
		if err!=nil{
			break
		}
		var msg ChatMessage
		if err:=json.Unmarshal(byteMsg, &msg); err!=nil{
			fmt.Println("Error unmarshaling:", err)

		}
		msg.TimeStamp = time.Now().Format(time.RFC3339)
		finalMsg, _ := json.Marshal(msg)
		c.hub.broadcast <- finalMsg
	}
}

func (c *Client) writePump(){
	defer func(){
		c.conn.Close()
	}()
	for{
		message, ok := <-c.send
		if !ok{
			c.conn.WriteMessage(websocket.CloseMessage, []byte{})
			return
		}
		err := c.conn.WriteMessage(websocket.TextMessage, message)
		if err != nil {
			return
		}
	}
}