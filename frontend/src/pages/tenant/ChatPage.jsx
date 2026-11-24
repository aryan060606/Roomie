
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/chat.css";

const getCurrentUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem("roomie_user") || "null");
    return user?.id ? String(user.id) : null;
  } catch {
    return null;
  }
};

const formatTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short"
  });
};

const getInitials = (name) => {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

function ChatPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const requestedConversationId = location.state?.conversationId
    ? Number(location.state.conversationId)
    : null;

  const currentUserId = useMemo(() => getCurrentUserId(), []);

  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [sendError, setSendError] = useState("");

  const selectedChat = chats.find(
    (chat) => chat.id === selectedChatId
  );

  const filteredChats = chats.filter((chat) =>
    chat.name.toLowerCase().includes(search.toLowerCase())
  );

  const loadConversations = useCallback(async () => {
    setLoadingChats(true);
    setChatError("");

    try {
      const response = await api.get("/messages/conversations");
      const data = response.data;

      const conversationList = (data.conversations || []).map((item) => {
        const participant = item.participant || {};
        const lastMessage = item.last_message;

        return {
          id: item.conversation_id,
          name: participant.full_name || "Roomie User",
          initials: getInitials(participant.full_name),
          property: item.property_id
            ? `Property #${item.property_id}`
            : "Roomie conversation",
          lastMessage: lastMessage?.message_text || "No messages yet",
          time: formatTime(lastMessage?.created_at || item.updated_at),
          unread: item.unread_count || 0
        };
      });

      setChats(conversationList);

      setSelectedChatId((previousId) => {
        if (
          requestedConversationId &&
          conversationList.some(
            (chat) => chat.id === requestedConversationId
          )
        ) {
          return requestedConversationId;
        }

        if (
          previousId &&
          conversationList.some((chat) => chat.id === previousId)
        ) {
          return previousId;
        }

        return conversationList[0]?.id || null;
      });
    } catch (error) {
      setChatError(
        error.response?.data?.message ||
          "Unable to load conversations. Please try again."
      );
    } finally {
      setLoadingChats(false);
    }
  }, [requestedConversationId]);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;

    setLoadingMessages(true);
    setMessageError("");
    setSendError("");
    setMessages([]);

    try {
      const response = await api.get(
        `/messages/conversations/${conversationId}`,
        {
          params: {
            page: 1,
            per_page: 100
          }
        }
      );

      const messageList = (response.data.messages || []).map((item) => ({
        id: item.id,
        sender:
          String(item.sender_id) === currentUserId ? "me" : "them",
        text: item.message_text,
        time: formatTime(item.created_at)
      }));

      setMessages(messageList);

      setChats((previousChats) =>
        previousChats.map((chat) =>
          chat.id === conversationId
            ? { ...chat, unread: 0 }
            : chat
        )
      );

      try {
        await api.put(
          `/messages/conversations/${conversationId}/read`
        );
      } catch {
        setMessageError(
          "Messages loaded, but read status could not be updated."
        );
      }
    } catch (error) {
      setMessageError(
        error.response?.data?.message ||
          "Unable to load messages. Please try again."
      );
    } finally {
      setLoadingMessages(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (selectedChatId) {
      loadMessages(selectedChatId);
    } else {
      setMessages([]);
    }
  }, [selectedChatId, loadMessages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const messageText = message.trim();

    if (!messageText || !selectedChatId || sending) return;

    setSending(true);
    setSendError("");

    try {
      const response = await api.post(
        `/messages/conversations/${selectedChatId}/send`,
        {
          message_text: messageText
        }
      );

      const sentMessage = response.data.data;

      const newMessage = {
        id: sentMessage.id,
        sender: "me",
        text: sentMessage.message_text,
        time: formatTime(sentMessage.created_at)
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        newMessage
      ]);

      setChats((previousChats) =>
        previousChats.map((chat) =>
          chat.id === selectedChatId
            ? {
                ...chat,
                lastMessage: sentMessage.message_text,
                time: formatTime(sentMessage.created_at)
              }
            : chat
        )
      );

      setMessage("");
    } catch (error) {
      setSendError(
        error.response?.data?.message ||
          "Message could not be sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  const handleSelectChat = (conversationId) => {
    setSelectedChatId(conversationId);
    setMessageError("");
    setSendError("");
  };

  return (
    <main className="chat-page">
      <div className="chat-page-heading">
        <div>
          <span className="chat-eyebrow">YOUR MESSAGES</span>
          <h1>Messages</h1>
          <p>Connect and communicate with your Roomie community.</p>
        </div>

        <button
          className="chat-back-button"
          onClick={() => navigate(-1)}
          type="button"
        >
          Back
        </button>
      </div>

      <section className="chat-container">
        <aside className="chat-sidebar">
          <div className="chat-sidebar-heading">
            <h2>Conversations</h2>
            <span>{chats.length}</span>
          </div>

          <input
            className="chat-search"
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="chat-list">
            {loadingChats ? (
              <div className="chat-loading">
                <span className="chat-spinner" />
                <p>Loading conversations...</p>
              </div>
            ) : chatError ? (
              <div className="chat-error">
                <p>{chatError}</p>
                <button type="button" onClick={loadConversations}>
                  Try Again
                </button>
              </div>
            ) : filteredChats.length > 0 ? (
              filteredChats.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  className={`chat-contact ${
                    selectedChatId === chat.id ? "active" : ""
                  }`}
                  onClick={() => handleSelectChat(chat.id)}
                >
                  <span className="chat-avatar">{chat.initials}</span>

                  <span className="chat-contact-info">
                    <strong>{chat.name}</strong>
                    <small>{chat.lastMessage}</small>
                  </span>

                  <span className="chat-contact-meta">
                    <small>{chat.time}</small>
                    {chat.unread > 0 && (
                      <span className="chat-unread">
                        {chat.unread}
                      </span>
                    )}
                  </span>
                </button>
              ))
            ) : (
              <p className="chat-empty">
                {search
                  ? "No conversations found."
                  : "You don't have any conversations yet."}
              </p>
            )}
          </div>
        </aside>

        <section className="chat-conversation">
          {selectedChat ? (
            <>
              <header className="chat-conversation-header">
                <span className="chat-avatar">
                  {selectedChat.initials}
                </span>

                <div>
                  <h2>{selectedChat.name}</h2>
                  <p>{selectedChat.property}</p>
                </div>
              </header>

              <div className="chat-messages">
                <div className="chat-date-divider">
                  Conversation
                </div>

                {loadingMessages ? (
                  <div className="chat-loading">
                    <span className="chat-spinner" />
                    <p>Loading messages...</p>
                  </div>
                ) : messageError && messages.length === 0 ? (
                  <div className="chat-error chat-message-error">
                    <p>{messageError}</p>
                    <button
                      type="button"
                      onClick={() => loadMessages(selectedChatId)}
                    >
                      Try Again
                    </button>
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((item) => (
                    <div
                      key={item.id}
                      className={`chat-message-row ${
                        item.sender === "me" ? "sent" : "received"
                      }`}
                    >
                      <div className="chat-message">
                        <p>{item.text}</p>
                        <small>{item.time}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="chat-empty-state">
                    <h2>No messages yet</h2>
                    <p>Send a message to start the conversation.</p>
                  </div>
                )}
              </div>

              {messageError && messages.length > 0 && (
                <p className="chat-inline-error">{messageError}</p>
              )}

              {sendError && (
                <p className="chat-inline-error">{sendError}</p>
              )}

              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  aria-label="Type your message"
                  maxLength={5000}
                  disabled={loadingMessages}
                />

                <button
                  type="submit"
                  disabled={!message.trim() || sending || loadingMessages}
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty-state">
              <h2>
                {loadingChats
                  ? "Loading conversations..."
                  : "Select a conversation"}
              </h2>
              <p>
                {loadingChats
                  ? "Please wait while your messages load."
                  : "Choose a person from the conversation list to view your messages."}
              </p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default ChatPage;
