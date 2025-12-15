
-- Enable the uuid-ossp extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create chat_rooms table
CREATE TABLE IF NOT EXISTS chat_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user1_id UUID REFERENCES auth.users(id) NOT NULL,
  user2_id UUID REFERENCES auth.users(id) NOT NULL,
  CONSTRAINT unique_chat_room_pair UNIQUE (user1_id, user2_id),
  CONSTRAINT unique_chat_room_pair_reversed UNIQUE (user2_id, user1_id)
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sender_id UUID REFERENCES auth.users(id) NOT NULL,
  receiver_id UUID REFERENCES auth.users(id) NOT NULL,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'chat' NOT NULL, -- 'chat' or 'video_call_request'
  is_read BOOLEAN DEFAULT FALSE,
  chat_room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE
);

-- Optional: Add Row Level Security (RLS) policies for chat_rooms
ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow individual access to own chat rooms" ON chat_rooms
  FOR SELECT USING (
    (auth.uid() = user1_id) OR (auth.uid() = user2_id)
  );

CREATE POLICY "Allow authenticated users to insert chat rooms" ON chat_rooms
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow individual update of chat rooms" ON chat_rooms
  FOR UPDATE USING (
    (auth.uid() = user1_id) OR (auth.uid() = user2_id)
  );

-- Optional: Add Row Level Security (RLS) policies for messages
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow individual access to own messages" ON messages
  FOR SELECT USING (
    (auth.uid() = sender_id) OR (auth.uid() = receiver_id)
  );

CREATE POLICY "Allow authenticated users to insert messages" ON messages
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow individual update of messages" ON messages
  FOR UPDATE USING (
    (auth.uid() = sender_id) OR (auth.uid() = receiver_id)
  );

