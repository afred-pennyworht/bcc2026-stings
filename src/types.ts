export type SlotSpeaker = {
  name: string;
  handle?: string;
  photo_path: string;
  role: "speaker" | "moderator";
};

export type SlotData = {
  slot_id: string;
  slot_type: "charla" | "panel" | "keynote";
  slot_time: string;
  slot_day: string;
  talk_title: string;
  speakers: SlotSpeaker[];
};
