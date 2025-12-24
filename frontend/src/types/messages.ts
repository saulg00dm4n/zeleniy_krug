export type Dialog = {
  dialogid: number;
  other_user_id: number;
  other_username: string;
  unread_count: number;
  last_message: Message;
};

export type Message = {
  id: number;
  dialogid: number;
  senderid: number;
  recipientid: number;
  content: string;
  createdat: string;
  readat?: string | null;
};
