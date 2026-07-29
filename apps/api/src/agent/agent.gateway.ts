import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AgentService } from './agent.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'agent',
})
export class AgentGateway {
  @WebSocketServer()
  server: Server;

  constructor(private agentService: AgentService) {}

  @SubscribeMessage('run-pipeline')
  async handleRunPipeline(
    @MessageBody() data: { projectId: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { projectId, message } = data;

    client.emit('pipeline-start', { projectId });

    try {
      await this.agentService.runPipeline(projectId, message, (stage, msgs) => {
        client.emit('pipeline-stage', { stage, messages: msgs });
      });
      client.emit('pipeline-complete', { projectId });
    } catch (err: any) {
      client.emit('pipeline-error', { projectId, error: err.message });
    }
  }
}
