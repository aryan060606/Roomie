
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MessageCircle,
  Send,
  Clock,
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/OwnerInbox.css";

const formatConversationTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const messageDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const difference = Math.floor(
    (today - messageDate) / (1000 * 60 * 60 * 24)
  );

  if (difference === 0) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (difference === 1) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
};

function OwnerInbox() {
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError("");

        const [conversationResult, propertyResult] =
          await Promise.allSettled([
            api.get("/api/messages/conversations"),
            api.get("/api/properties/"),
          ]);

        if (conversationResult.status === "rejected") {
          throw conversationResult.reason;
        }

        const conversationData = conversationResult.value.data;

        const propertyData =
          propertyResult.status === "fulfilled"
            ? propertyResult.value.data
            : null;

        const properties =
          propertyData?.properties ||
          propertyData?.data?.properties ||
          [];

        const propertyMap = {};

        properties.forEach((property) => {
          propertyMap[String(property.id)] = property.title;
        });

        const conversationList =
          conversationData?.conversations ||
          conversationData?.data?.conversations ||
          [];

        const formattedConversations = conversationList.map(
          (conversation) => {
            const participant = conversation.participant || {};
            const lastMessage = conversation.last_message || {};

            return {
              id: String(conversation.conversation_id),
              name: participant.full_name || "Unknown User",
              property:
                propertyMap[String(conversation.property_id)] ||
                "Property enquiry",
              lastMessage:
                lastMessage.message_text || "No messages yet",
              time: formatConversationTime(
                lastMessage.created_at ||
                conversation.updated_at ||
                conversation.created_at
              ),
              unread: Number(conversation.unread_count || 0),
            };
          }
        );

        if (isMounted) {
          setConversations(formattedConversations);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load conversations. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchConversations();

    return () => {
      isMounted = false;
    };
  }, []);

  const unreadCount = conversations.reduce(
    (total, chat) => total + chat.unread,
    0
  );

  const filteredConversations = conversations.filter((chat) => {
    const matchesSearch =
      chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.property.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "Unread" && chat.unread > 0);

    return matchesSearch && matchesFilter;
  });

  const openChat = (chat) => {
    setConversations((previous) =>
      previous.map((item) =>
        item.id === chat.id
          ? { ...item, unread: 0 }
          : item
      )
    );

    navigate(`/owner/chat/${chat.id}`);
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  return (
    <div className="owner-inbox-main">
      <header className="inbox-header">
        <div>
          <p className="inbox-eyebrow">OWNER WORKSPACE</p>
          <h1>Messages</h1>
          <p>
            Communicate with people interested in your properties.
          </p>
        </div>

        <div className="inbox-header-icon">
          <MessageCircle size={25} />
        </div>
      </header>

      <section className="inbox-summary">
        <div className="inbox-summary-icon">
          <MessageCircle size={23} />
        </div>

        <div>
          <h2>{conversations.length} Conversations</h2>
          <p>
            You have {unreadCount} unread messages waiting for your response.
          </p>
        </div>
      </section>

      <section className="inbox-content">
        <div className="inbox-content-header">
          <div>
            <h2>Your Conversations</h2>
            <p>All your property enquiries in one place.</p>
          </div>

          <span className="inbox-total">
            {filteredConversations.length} Chats
          </span>
        </div>

        <div className="inbox-toolbar">
          <div className="inbox-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="inbox-filters">
            <button
              className={activeFilter === "All" ? "active" : ""}
              onClick={() => setActiveFilter("All")}
            >
              All
            </button>

            <button
              className={activeFilter === "Unread" ? "active" : ""}
              onClick={() => setActiveFilter("Unread")}
            >
              Unread
            </button>
          </div>
        </div>

        <div className="inbox-conversation-list">
          {loading ? (
            <div className="inbox-empty">
              <MessageCircle size={42} />
              <h3>Loading conversations...</h3>
              <p>Please wait while we fetch your messages.</p>
            </div>
          ) : error ? (
            <div className="inbox-empty">
              <MessageCircle size={42} />
              <h3>Unable to load conversations</h3>
              <p>{error}</p>
            </div>
          ) : filteredConversations.length > 0 ? (
            filteredConversations.map((chat) => (
              <div
                className="inbox-conversation-card"
                key={chat.id}
                onClick={() => openChat(chat)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openChat(chat);
                  }
                }}
              >
                <div className="inbox-avatar-wrapper">
                  <div className="inbox-avatar-initials">
                    {getInitials(chat.name)}
                  </div>
                </div>

                <div className="inbox-conversation-details">
                  <div className="inbox-name-row">
                    <h3>{chat.name}</h3>

                    <span className="inbox-time">
                      <Clock size={13} />
                      {chat.time}
                    </span>
                  </div>

                  <p className="inbox-property">
                    {chat.property}
                  </p>

                  <div className="inbox-message-row">
                    <p>{chat.lastMessage}</p>

                    {chat.unread > 0 && (
                      <span className="inbox-unread-count">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  className="inbox-open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    openChat(chat);
                  }}
                  aria-label={`Open chat with ${chat.name}`}
                >
                  <Send size={17} />
                </button>
              </div>
            ))
          ) : (
            <div className="inbox-empty">
              <MessageCircle size={42} />
              <h3>No conversations found</h3>
              <p>
                {searchTerm || activeFilter === "Unread"
                  ? "Try searching for another name or property."
                  : "Your property enquiries will appear here."}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default OwnerInbox;
