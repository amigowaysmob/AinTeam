import { mapExternalChatList } from "./externalChatMapper";
// import { fetchData } from "./api/Api"; // enable when the API is ready

const USE_MOCK = true; // set to false when the backend API is ready

const MOCK = {
  data: [
    { id: 1, name: "Anand", last_message: "Hiii.. just check my work", last_message_time: "2026-11-24T10:20:00", unread_count: 2 },
    { id: 2, name: "Divya", last_message: "Hiii.. just check my work", last_message_time: "2026-11-23T09:10:00", unread_count: 0 },
    { id: 3, name: "Nanda", last_message: "Hiii.. just check my work", last_message_time: "2026-11-19T09:10:00", unread_count: 1 },
    { id: 4, name: "Dinesh", last_message: "Hiii.. just check my work", last_message_time: "2026-11-19T09:10:00", unread_count: 0 },
    { id: 5, name: "Amigo", last_message: "Hiii.. just check my work", last_message_time: "2026-11-18T09:10:00", unread_count: 0, photo: "" },
    { id: 6, name: "Sanchay", last_message: "Hiii.. just check my work", last_message_time: "2026-11-18T09:10:00", unread_count: 0 },
  ],
};

export const getExternalChats = async ({ search = "" } = {}) => {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 400));
    return mapExternalChatList(MOCK);
  }
  // TODO: replace the endpoint name and body with what the backend team gives
  // const res = await fetchData("external-chat-list", "POST", { search });
  // return mapExternalChatList(res);
  return [];
};