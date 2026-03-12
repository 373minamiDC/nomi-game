import { getSupabase } from "./supabase";

function generateRoomCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function createRoom() {
  const code = generateRoomCode();
  const { data, error } = await getSupabase()
    .from("rooms")
    .insert({
      code,
      game_type: "destiny_quiz",
      status: "waiting",
      current_question: null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function findRoomByCode(code: string) {
  const { data, error } = await getSupabase()
    .from("rooms")
    .select("*")
    .eq("code", code)
    .eq("status", "waiting")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) throw error;
  return data;
}

export async function joinRoom(roomId: string, playerName: string) {
  const { data, error } = await getSupabase()
    .from("players")
    .insert({ room_id: roomId, name: playerName })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRoomStatus(roomId: string, status: string) {
  const { error } = await getSupabase()
    .from("rooms")
    .update({ status })
    .eq("id", roomId);

  if (error) throw error;
}

export async function setRoomQuestion(roomId: string, question: string) {
  const { error } = await getSupabase()
    .from("rooms")
    .update({ current_question: question, status: "answering" })
    .eq("id", roomId);

  if (error) throw error;
}

export async function submitAnswer(playerId: string, answer: string) {
  const { error } = await getSupabase()
    .from("players")
    .update({ answer })
    .eq("id", playerId);

  if (error) throw error;
}

export async function resetPlayerAnswers(roomId: string) {
  const { error } = await getSupabase()
    .from("players")
    .update({ answer: null })
    .eq("room_id", roomId);

  if (error) throw error;
}

export async function getPlayersInRoom(roomId: string) {
  const { data, error } = await getSupabase()
    .from("players")
    .select("*")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });

  if (error) throw error;
  return data;
}

export function subscribeToPlayers(
  roomId: string,
  callback: (players: any[]) => void
) {
  return getSupabase()
    .channel(`room-players-${roomId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "players",
        filter: `room_id=eq.${roomId}`,
      },
      async () => {
        const players = await getPlayersInRoom(roomId);
        callback(players);
      }
    )
    .subscribe();
}

export function subscribeToRoom(
  roomId: string,
  callback: (room: any) => void
) {
  return getSupabase()
    .channel(`room-${roomId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "rooms",
        filter: `id=eq.${roomId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();
}
