import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  SubscribeMessage,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;
  constructor(private jwtService: JwtService) { }


  // Store all online users
  private onlineUsers = new Set<string>();

  handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;

      const user = this.jwtService.verify(token);

      client.data.user = user; // ✅ IMPORTANT FIX

      client.join(user.id);
      // Mark online
      this.onlineUsers.add(user.id);

      console.log('CONNECTED ✔', user.id);

      // Notify everyone
      this.server.emit('user-online', user.id);
      // Send current online users to newly connected user
      client.emit('online-users', Array.from(this.onlineUsers));
    } catch (err) {
      console.log('Socket auth failed');
      client.disconnect();
    }
  }

  // handleDisconnect(client: Socket) {
  //   const user = client.data.user;

  //   if (user) {
  //     console.log(`${user.id} disconnected`);
  //     this.server.emit('user-offline', user.id);
  //   }
  // }

  handleDisconnect(client: Socket) {
    const user = client.data.user;

    if (!user) return;

    this.onlineUsers.delete(user.id);

    console.log(`❌ DISCONNECTED : ${user.id}`);

    this.server.emit('user-offline', user.id);
  }


  @SubscribeMessage('join-conversation')
  handleJoinRoom(client: Socket, conversationId: string) {
    client.join(conversationId);
    console.log(
      client.data.user.id,
      "JOINED ROOM:ffbfbfb",
      conversationId,
    );
    console.log('JOINED ROOM:', conversationId);
  }


  // @SubscribeMessage('send-message')
  // async handleMessage(client: Socket, payload: any) {
  //   const sender = client.data.user;

  //   // 1. Save message in DB (call service or model)
  //   const message = {
  //     conversationId: payload.conversationId,
  //     senderId: sender.id,
  //     text: payload.text,
  //     createdAt: new Date(),
  //   };

  //   // 2. Send to receiver instantly
  //   this.server.to(payload.receiverId).emit('message', message);
  //   this.server.to(sender.id).emit('message', message);
  // }


  @SubscribeMessage("typing")
  handleTyping(client: Socket, payload: any) {
    console.log("Typing received:", payload);

    const sender = client.data.user;
    console.log('sender', sender)

    client.to(payload.conversationId).emit("typing", {
      conversationId: payload.conversationId,
      userId: sender.id,
      userName: sender.name,
      isTyping: payload.isTyping,
    });
  }
  // send to conversation room 
  // @SubscribeMessage('send-message')
  // async handleMessage(client: Socket, payload: any) {
  //   const sender = client.data.user;

  //   const message = {
  //     conversationId: payload.conversationId,
  //     senderId: sender.id,
  //     text: payload.text,
  //     createdAt: new Date(),
  //   };

  //   console.log('payload.conversationId', payload.conversationId)

  //   // 🔥 IMPORTANT: send to conversation room instead of userId
  //   this.server
  //     .to(payload.conversationId)
  //     .emit('message', message);
  // }

  @SubscribeMessage("send-message")
  handleMessage(client: Socket, payload: any) {

    console.log("SEND MESSAGE RECEIVED");
    console.log(payload);

    const sender = client.data.user;

    const message = {
      conversationId: payload.conversationId,
      senderId: sender.id,
      text: payload.text,
      createdAt: new Date(),
    };

    client.to(payload.conversationId).emit("message", message);
  }


  // Optional
  @SubscribeMessage('get-online-users')
  getOnlineUsers(client: Socket) {
    client.emit('online-users', Array.from(this.onlineUsers));
  }
}