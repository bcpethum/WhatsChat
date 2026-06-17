import React, { createContext, useState, useContext, ReactNode } from 'react';
import { dummyConversationData, dummyMessages, dummyUsers, dummyUserProfile } from '@/assets/assets';

export interface User {
  _id: string;
  name: string;
  email: string;
  handle: string;
  avatar: string;
  bio: string;
  isOnline?: boolean;
  lastSeen?: string;
}

export interface Message {
  _id: string;
  sender: string;
  receiver: string;
  conversationId: string;
  text?: string;
  mediaUrl?: string;
  mediaType?: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  isGroup: boolean;
  participant: User;
  lastMessage?: Message;
  updatedAt: string;
}

interface AppContextType {
  // Auth State
  isSignedIn: boolean;
  currentUser: User;
  login: (email: string) => boolean;
  register: (name: string, handle: string, email: string) => void;
  logout: () => void;
  updateUserProfile: (fields: Partial<User>) => void;

  // Chat State
  conversations: Conversation[];
  messages: Message[];
  sendMessage: (conversationId: string, text?: string, mediaUrl?: string) => void;
  getOrCreateConversation: (participant: User) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>({
    _id: dummyUserProfile._id,
    name: dummyUserProfile.name,
    email: dummyUserProfile.email,
    handle: dummyUserProfile.handle,
    avatar: dummyUserProfile.avatar,
    bio: dummyUserProfile.bio,
    isOnline: true,
    lastSeen: dummyUserProfile.lastSeen,
  });

  const [conversations, setConversations] = useState<Conversation[]>(
    dummyConversationData.map(c => ({
      _id: c._id,
      isGroup: c.isGroup,
      participant: {
        _id: c.participant._id,
        name: c.participant.name,
        email: c.participant.email,
        handle: c.participant.handle,
        avatar: c.participant.avatar,
        isOnline: c.participant.isOnline,
        lastSeen: c.participant.lastSeen,
        bio: "Hey there! I am using ChatApp.",
      },
      lastMessage: c.lastMessage ? {
        _id: c.lastMessage._id,
        sender: c.lastMessage.sender,
        receiver: c.lastMessage.receiver || "",
        conversationId: c.lastMessage.conversationId,
        text: c.lastMessage.text || undefined,
        mediaUrl: 'mediaUrl' in c.lastMessage ? (c.lastMessage as any).mediaUrl : undefined,
        mediaType: 'mediaType' in c.lastMessage ? (c.lastMessage as any).mediaType : undefined,
        read: c.lastMessage.read,
        createdAt: c.lastMessage.createdAt,
        updatedAt: c.lastMessage.updatedAt,
      } : undefined,
      updatedAt: c.updatedAt,
    }))
  );

  const [messages, setMessages] = useState<Message[]>(
    dummyMessages.map(m => ({
      _id: m._id,
      sender: m.sender,
      receiver: m.receiver,
      conversationId: m.conversationId,
      text: m.text || undefined,
      mediaUrl: 'mediaUrl' in m ? (m as any).mediaUrl : undefined,
      mediaType: 'mediaType' in m ? (m as any).mediaType : undefined,
      read: m.read,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    }))
  );

  // Authentication functions
  const login = (email: string): boolean => {
    const formattedEmail = email.trim().toLowerCase();
    // Try to find if user is in dummyUsers
    const foundUser = dummyUsers.find(u => u.email.toLowerCase() === formattedEmail);
    if (foundUser) {
      setCurrentUser({
        _id: foundUser._id,
        name: foundUser.name,
        email: foundUser.email,
        handle: foundUser.handle,
        avatar: foundUser.avatar,
        bio: foundUser.bio,
        isOnline: true,
      });
    } else if (formattedEmail === dummyUserProfile.email.toLowerCase()) {
      setCurrentUser({
        _id: dummyUserProfile._id,
        name: dummyUserProfile.name,
        email: dummyUserProfile.email,
        handle: dummyUserProfile.handle,
        avatar: dummyUserProfile.avatar,
        bio: dummyUserProfile.bio,
        isOnline: true,
      });
    } else {
      // Mock log in successfully with custom credentials anyway
      setCurrentUser({
        _id: "current_user",
        name: email.split('@')[0],
        email: email,
        handle: email.split('@')[0],
        avatar: "https://i.pravatar.cc/150?img=11",
        bio: "Hey there! I am using ChatApp.",
        isOnline: true,
      });
    }
    setIsSignedIn(true);
    return true;
  };

  const register = (name: string, handle: string, email: string) => {
    setCurrentUser({
      _id: "current_user",
      name: name,
      handle: handle.replace(/\s/g, '').toLowerCase(),
      email: email,
      avatar: "https://i.pravatar.cc/150?img=11",
      bio: "Hey there! I am using ChatApp.",
      isOnline: true,
    });
    setIsSignedIn(true);
  };

  const logout = () => {
    setIsSignedIn(false);
  };

  const updateUserProfile = (fields: Partial<User>) => {
    setCurrentUser(prev => ({
      ...prev,
      ...fields,
    }));
  };

  // Chat actions
  const sendMessage = (conversationId: string, text?: string, mediaUrl?: string) => {
    const newMsg: Message = {
      _id: `msg_${Date.now()}`,
      sender: currentUser._id,
      receiver: "", // will be inferred or set based on participant
      conversationId,
      text,
      mediaUrl,
      mediaType: mediaUrl ? 'image' : undefined,
      read: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Find the participant to fill receiver if applicable
    const conv = conversations.find(c => c._id === conversationId);
    if (conv) {
      newMsg.receiver = conv.participant._id;
    }

    setMessages(prev => [...prev, newMsg]);

    // Update conversation's lastMessage and updatedAt
    setConversations(prev =>
      prev.map(c => {
        if (c._id === conversationId) {
          return {
            ...c,
            lastMessage: newMsg,
            updatedAt: newMsg.createdAt,
          };
        }
        return c;
      }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    );

    // Mock a response after 1.5 seconds if message is not empty and not media mock
    if (text && !mediaUrl) {
      setTimeout(() => {
        const responseMsg: Message = {
          _id: `msg_${Date.now() + 1}`,
          sender: conv?.participant._id || "user_1",
          receiver: currentUser._id,
          conversationId,
          text: `Thanks for messaging! Let's talk more soon. 👍`,
          read: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setMessages(prev => [...prev, responseMsg]);
        setConversations(prev =>
          prev.map(c => {
            if (c._id === conversationId) {
              return {
                ...c,
                lastMessage: responseMsg,
                updatedAt: responseMsg.createdAt,
              };
            }
            return c;
          }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        );
      }, 1500);
    }
  };

  const getOrCreateConversation = (participant: User): string => {
    // Check if conversation with this participant already exists
    const existing = conversations.find(c => c.participant._id === participant._id);
    if (existing) {
      return existing._id;
    }

    const newId = `conv_${Date.now()}`;
    const newConv: Conversation = {
      _id: newId,
      isGroup: false,
      participant,
      updatedAt: new Date().toISOString(),
    };

    setConversations(prev => [newConv, ...prev]);
    return newId;
  };

  return (
    <AppContext.Provider
      value={{
        isSignedIn,
        currentUser,
        login,
        register,
        logout,
        updateUserProfile,
        conversations,
        messages,
        sendMessage,
        getOrCreateConversation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
