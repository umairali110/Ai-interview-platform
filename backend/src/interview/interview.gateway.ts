import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AiService } from '../ai/ai.service';

/**
 * Handles the live turn-by-turn voice interview loop.
 * Frontend flow:
 *  1. Client records answer -> transcribes locally (Whisper/browser STT)
 *  2. Client emits 'answer' with the transcript
 *  3. Server streams back the interviewer's next question via 'token' events
 *  4. Client speaks the assembled text via TTS
 */
@WebSocketGateway({ cors: { origin: process.env.FRONTEND_URL || '*' }, namespace: '/interview' })
export class InterviewGateway {
  @WebSocketServer() server: Server;

  constructor(private ai: AiService) {}

  @SubscribeMessage('answer')
  async handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    body: { role: string; conversationSoFar: { question: string; answer: string }[] },
  ) {
    const full = await this.ai.streamFollowUp({
      role: body.role,
      conversationSoFar: body.conversationSoFar,
      onToken: (token) => client.emit('token', token),
    });
    client.emit('done', { fullText: full });
  }
}
