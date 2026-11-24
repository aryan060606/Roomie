
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  MessageCircle,
  CheckCheck,
  Home,
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/OwnerChatPage.css";

const formatMessageTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

function OwnerChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [currentOwnerId, setCurrentOwnerId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchChat = async () => {
      try {
        setLoading(true);
        setError("");
        setConversation(null);
        setMessages([]);

        const [conversationResult, profileResult, propertyResult] =
          await Promise.allSettled([
            api.get("/api/messages/conversations"),
            api.get("/api/profile/"),
            api.get("/api/properties/"),
          ]);

        if (conversationResult.status === "rejected") {
          throw conversationResult.reason;
        }

        if (profileResult.status === "rejected") {
          throw profileResult.reason;
        }

        const conversationData = conversationResult.value.data;
        const profileData = profileResult.value.data;
        const propertyData =
          propertyResult.status === "fulfilled"
            ? propertyResult.value.data
            : null;

        const conversationList =
          conversationData?.conversations ||
          conversationData?.data?.conversations ||
          [];

        const selectedConversation = conversationList.find(
          (item) =>
            String(item.conversation_id) === String(id)
        );

        if (!selectedConversation) {
          if (isMounted) {
            setConversation(null);
          }
          return;
        }

        const ownerId = profileData?.user?.id;

        if (!ownerId) {
          throw new Error("Unable to identify the logged-in owner.");
        }

        const participant =
          selectedConversation.participant || {};

        const properties =
          propertyData?.properties ||
          propertyData?.data?.properties ||
          [];

        const selectedProperty = properties.find(
          (property) =>
            String(property.id) ===
            String(selectedConversation.property_id)
        );

        if (isMounted) {
          setCurrentOwnerId(Number(ownerId));

          setConversation({
            id: String(selectedConversation.conversation_id),
            name: participant.full_name || "Unknown User",
            property:
              selectedProperty?.title || "Property enquiry",
          });
        }

        const messageResult = await api.get(
          `/api/messages/conversations/${id}`,
          {
            params: {
              page: 1,
              per_page: 100,
            },
          }
        );

        const messageData = messageResult.data;

        const messageList =
          messageData?.messages ||
          messageData?.data?.messages ||
          [];

        const formattedMessages = messageList.map((message) => ({
          id: message.id,
          text: message.message_text,
          sender:
            Number(message.sender_id) === Number(ownerId)
              ? "owner"
              : "applicant",
          time: formatMessageTime(message.created_at),
          isRead: message.is_read,
        }));

        if (isMounted) {
          setMessages(formattedMessages);
        }

        await api.put(
          `/api/messages/conversations/${id}/read`
        );
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load this conversation."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchChat();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const trimmedMessage = newMessage.trim();

    if (!trimmedMessage || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await api.post(
        `/api/messages/conversations/${id}/send`,
        {
          message_text: trimmedMessage,
        }
      );

      const sentMessage =
        response.data?.data || response.data;

      if (!sentMessage?.id) {
        throw new Error("The message could not be confirmed by the server.");
      }

      const formattedMessage = {
        id: sentMessage.id,
        text: sentMessage.message_text,
        sender:
          Number(sentMessage.sender_id) === Number(currentOwnerId)
            ? "owner"
            : "applicant",
        time: formatMessageTime(sentMessage.created_at),
        isRead: sentMessage.is_read,
      };

      setMessages((previous) => [
        ...previous,
        formattedMessage,
      ]);

      setNewMessage("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name) => {
    return (name || "User")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  if (loading) {
    return (
      <div className="owner-chat-main">
        <div className="chat-not-found">
          <MessageCircle size={45} />
          <h2>Loading Conversation...</h2>
          <p>Please wait while we load your messages.</p>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="owner-chat-main">
        <div className="chat-not-found">
          <MessageCircle size={45} />
          <h2>Conversation Not Found</h2>
          <p>
            {error ||
              "This conversation may no longer be available."}
          </p>

          <button onClick={() => navigate("/owner/messages")}>
            Back to Messages
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="owner-chat-main">
      <div className="chat-page-header">
        <button
          className="chat-back-button"
          onClick={() => navigate("/owner/messages")}
        >
          <ArrowLeft size={18} />
          Back to Messages
        </button>

        <p>OWNER WORKSPACE</p>
      </div>

      <section className="chat-container">
        <div className="chat-header">
          <div className="chat-person">
            <div className="chat-avatar-initials">
              {getInitials(conversation.name)}
            </div>

            <div>
              <h2>{conversation.name}</h2>
              <span>Conversation</span>
            </div>
          </div>
        </div>

        <div className="chat-property-info">
          <Home size={18} />

          <div>
            <span>Enquiry about</span>
            <strong>{conversation.property}</strong>
          </div>
        </div>

        <div className="chat-messages">
          <div className="chat-date-divider">
            <span>Conversation</span>
          </div>

          {error && (
            <div className="chat-error-message">
              {error}
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`chat-message-row ${
                message.sender === "owner"
                  ? "sent"
                  : "received"
              }`}
            >
              <div className="chat-message-bubble">
                <p>{message.text}</p>

                <div className="chat-message-meta">
                  <span>{message.time}</span>

                  {message.sender === "owner" && (
                    <CheckCheck size={14} />
                  )}
                </div>
              </div>
            </div>
          ))}

          {messages.length === 0 && (
            <div className="chat-empty">
              <MessageCircle size={35} />
              <p>No messages yet. Start the conversation!</p>
            </div>
          )}
        </div>

        <form
          className="chat-input-area"
          onSubmit={sendMessage}
        >
          <input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            maxLength={5000}
            disabled={sending}
          />

          <button
            type="submit"
            className="chat-send-button"
            disabled={!newMessage.trim() || sending}
            aria-label="Send message"
          >
            <Send size={19} />
          </button>
        </form>
      </section>
    </div>
  );
}

export default OwnerChatPage;
