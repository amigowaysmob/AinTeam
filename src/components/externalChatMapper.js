// Convert ONE item from the API response into the shape the UI uses.
// When the real API arrives, only change the right-hand side names.
export const mapExternalChat = (item = {}) => ({
  id: String(item.id ?? item.conversation_id ?? ""),
  name: item.name ?? item.contact_name ?? "",
  photo: item.photo ?? item.profile_image ?? "",
  lastMessage: item.last_message ?? item.message ?? "",
  time: item.last_message_time ?? item.updated_at ?? "",
  unread: Number(item.unread_count ?? 0),
});

// Convert the whole response. Change `res?.data` to the real list key.
export const mapExternalChatList = (res) =>
  (res?.data ?? res?.allConversations ?? []).map(mapExternalChat);