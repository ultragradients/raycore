import { Vector2 } from '../utils/math';

export interface NetworkPlayer {
  id: string;
  name: string;
  position: Vector2;
  angle: number;
  health: number;
  currentWeapon: number;
  color: string;
}

export interface NetworkState {
  players: NetworkPlayer[];
  enemies: any[];
}

export class NetworkManager {
  localPlayerId: string;
  playerName: string;
  roomId: string;
  peers: Map<string, RTCPeerConnection> = new Map();
  dataChannels: Map<string, RTCDataChannel> = new Map();
  onPlayerJoined?: (player: NetworkPlayer) => void;
  onPlayerLeft?: (playerId: string) => void;
  onGameStateUpdate?: (state: NetworkState) => void;
  
  private gameState: NetworkState = {
    players: [],
    enemies: []
  };
  
  constructor() {
    this.localPlayerId = Math.random().toString(36).substring(2, 9);
  }
  
  createRoom(roomId: string, playerName: string) {
    this.roomId = roomId;
    this.playerName = playerName;
    
    const localPlayer: NetworkPlayer = {
      id: this.localPlayerId,
      name: playerName,
      position: new Vector2(2, 2),
      angle: 0,
      health: 100,
      currentWeapon: 0,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    };
    
    this.gameState.players.push(localPlayer);
    
    // In a real implementation, this would use WebRTC signaling
    // For demo purposes, we'll simulate the network behavior
    console.log(`Room created: ${roomId}`);
    console.log(`Share this code with other players: ${roomId}`);
  }
  
  joinRoom(roomId: string, playerName: string) {
    this.roomId = roomId;
    this.playerName = playerName;
    
    const localPlayer: NetworkPlayer = {
      id: this.localPlayerId,
      name: playerName,
      position: new Vector2(3, 3),
      angle: 0,
      health: 100,
      currentWeapon: 0,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    };
    
    this.gameState.players.push(localPlayer);
    
    // Simulate joining a room
    console.log(`Joining room: ${roomId}`);
    
    // Simulate other players in the room
    setTimeout(() => {
      if (this.onPlayerJoined) {
        this.onPlayerJoined({
          id: 'bot1',
          name: 'BotPlayer',
          position: new Vector2(5, 5),
          angle: 0,
          health: 100,
          currentWeapon: 1,
          color: 'rgba(34, 197, 94, 0.9)'
        });
      }
    }, 1000);
  }
  
  updateGameState(update: {
    localPlayer: {
      position: Vector2;
      angle: number;
      health: number;
      currentWeapon: number;
    };
    enemies?: any[];
  }) {
    // Update local player
    const localPlayerIndex = this.gameState.players.findIndex(
      p => p.id === this.localPlayerId
    );
    
    if (localPlayerIndex !== -1) {
      this.gameState.players[localPlayerIndex] = {
        ...this.gameState.players[localPlayerIndex],
        ...update.localPlayer
      };
    }
    
    // Update enemies (host only)
    if (update.enemies) {
      this.gameState.enemies = update.enemies;
    }
    
    // Broadcast to other players
    this.broadcastGameState();
  }
  
  private broadcastGameState() {
    // In a real implementation, this would send data through WebRTC
    // For demo, we'll just call the update callback
    if (this.onGameStateUpdate) {
      this.onGameStateUpdate(this.gameState);
    }
  }
  
  private createPeerConnection(playerId: string): RTCPeerConnection {
    const config = {
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    };
    
    const pc = new RTCPeerConnection(config);
    
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // Send ICE candidate to peer
      }
    };
    
    pc.ondatachannel = (event) => {
      const channel = event.channel;
      this.setupDataChannel(channel, playerId);
    };
    
    return pc;
  }
  
  private setupDataChannel(channel: RTCDataChannel, playerId: string) {
    channel.onopen = () => {
      console.log(`Data channel opened with ${playerId}`);
    };
    
    channel.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleNetworkMessage(data, playerId);
    };
    
    this.dataChannels.set(playerId, channel);
  }
  
  private handleNetworkMessage(data: any, playerId: string) {
    switch (data.type) {
      case 'gameState':
        if (this.onGameStateUpdate) {
          this.onGameStateUpdate(data.payload);
        }
        break;
      case 'playerJoined':
        if (this.onPlayerJoined) {
          this.onPlayerJoined(data.payload);
        }
        break;
      case 'playerLeft':
        if (this.onPlayerLeft) {
          this.onPlayerLeft(playerId);
        }
        break;
    }
  }
  
  disconnect() {
    this.peers.forEach(pc => pc.close());
    this.dataChannels.forEach(channel => channel.close());
    this.peers.clear();
    this.dataChannels.clear();
  }
}