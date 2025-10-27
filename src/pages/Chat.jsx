import React, { useCallback, useEffect, useState } from "react";
import {
  PiChatBold,
  PiDotsThreeCircleBold,
  PiPaperPlaneTiltBold,
  PiShieldCheckBold,
} from "react-icons/pi";
import { apiClient } from "../utils/api";

const Chatting = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [chatMates, setChatMates] = useState([]);
  const [selectedChatMate, setSelectedChatMate] = useState(null);
  const [isChatHidden, setIsChatHidden] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/account/matches/conversations/");
      setChatMates(data?.conversations || []);
    } catch (error) {
      console.log(error);
    }
  }, []);

  const fetchMessages = useCallback(async (chatMate) => {
    if (!chatMate?.other_user?.id) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);
    try {
      const { data } = await apiClient.get(
        "/account/messages/conversation/",
        {
          params: { user_id: chatMate.other_user.id },
        }
      );

      const payload = Array.isArray(data)
        ? data
        : data?.messages || data?.results || [];

      setMessages(payload);
    } catch (error) {
      console.log(error);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleInputChange = (event) => {
    setInputText(event.target.value);
  };

  const sendMessage = async () => {
    if (!selectedChatMate?.other_user?.id || !inputText.trim()) {
      return;
    }

    try {
      await apiClient.post("/account/messages/", {
        recipient_id: selectedChatMate.other_user.id,
        content: inputText.trim(),
      });

      setInputText("");
      fetchMessages(selectedChatMate);
      loadConversations();
    } catch (error) {
      console.log(error);
    }
  };

  const selectChatMate = (chatMate) => {
    setSelectedChatMate(chatMate);
    fetchMessages(chatMate);
    setIsChatHidden(false);
  };

  const toggleChatVisibility = () => {
    setIsChatHidden((prev) => !prev);
  };

  const renderEmptyState = () => (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-slate-500">
      <PiChatBold className="h-12 w-12 text-brand/60" />
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-charcoal">
          Select someone to start chatting
        </h3>
        <p className="text-sm text-slate-500">
          Your active conversations will appear here. Pick a match or explore
          new profiles to start a conversation.
        </p>
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
      {loadingMessages ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-500">
          Loading conversation...
        </div>
      ) : messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-500">
          No messages yet. Say hi to break the ice!
        </div>
      ) : (
        messages.map((message) => {
          const isFromMe = Boolean(message.is_from_me);

          return (
            <div
              key={message.id}
              className={`flex ${isFromMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs rounded-3xl px-4 py-3 text-sm shadow-sm ${
                  isFromMe
                    ? "bg-brand text-white"
                    : "bg-white/80 text-charcoal"
                }`}
              >
                <p className="font-medium">
                  {isFromMe ? "You" : message.sender?.username || "Match"}
                </p>
                <p className="mt-1">{message.content}</p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="flex min-h-full px-0 py-0">
      <div className="mx-auto flex w-full max-w-6xl overflow-hidden rounded-3xl bg-white/60 shadow-soft backdrop-blur-xl">
        <aside className="hidden w-80 border-r border-white/60 bg-white/70 p-6 md:flex md:flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-charcoal">Chats</h2>
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
              {chatMates.length} active
            </span>
          </div>
          <div className="mt-6 flex-1 space-y-4 overflow-y-auto pr-2">
            {chatMates.map((chatMate) => {
              const isSelected =
                selectedChatMate?.match_id === chatMate.match_id;
              const { other_user: otherUser, last_message: lastMessage } =
                chatMate;

              return (
                <button
                  key={chatMate.match_id}
                  onClick={() => selectChatMate(chatMate)}
                  className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition ${
                    isSelected
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-transparent bg-white/80 text-charcoal hover:border-brand hover:bg-brand/5"
                  }`}
                  type="button"
                >
                  <img
                    src={otherUser?.profile_picture}
                    alt={otherUser?.username}
                    className="h-12 w-12 rounded-2xl object-cover"
                  />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold">
                      {otherUser?.username || "Match"}
                    </p>
                    {lastMessage?.content && (
                      <p className="text-xs text-slate-500 line-clamp-2">
                        {lastMessage.content}
                      </p>
                    )}
                  </div>
                  <PiDotsThreeCircleBold className="h-5 w-5 text-slate-400" />
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex min-h-[600px] flex-1 flex-col">
          {!selectedChatMate ? (
            renderEmptyState()
          ) : (
            <>
              <header className="flex items-center justify-between border-b border-white/60 bg-white/70 px-6 py-5">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedChatMate.other_user?.profile_picture}
                    alt={selectedChatMate.other_user?.username}
                    className="h-12 w-12 rounded-2xl object-cover"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal">
                      {selectedChatMate.other_user?.username}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedChatMate.other_user?.age
                        ? `${selectedChatMate.other_user.age} yrs`
                        : "New connection"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleChatVisibility}
                    className="brand-outline-btn px-4 py-2 text-xs"
                    type="button"
                  >
                    {isChatHidden ? "Show chat" : "Hide chat"}
                  </button>
                  <button
                    className="rounded-full bg-slate-100 p-3 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
                    type="button"
                  >
                    <PiShieldCheckBold className="h-5 w-5" />
                  </button>
                </div>
              </header>

              {isChatHidden ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center text-slate-500">
                  <p className="text-sm">
                    Conversation hidden. Bring it back anytime.
                  </p>
                  <button
                    onClick={toggleChatVisibility}
                    className="brand-pill px-6 py-2 text-sm"
                    type="button"
                  >
                    Show chat
                  </button>
                </div>
              ) : (
                <>
                  {renderMessages()}
                  <div className="border-t border-white/60 bg-white/80 px-6 py-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={inputText}
                        onChange={handleInputChange}
                        placeholder="Type a message..."
                        className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                      <button
                        onClick={sendMessage}
                        className="brand-pill px-6 py-3 text-sm font-semibold"
                        type="button"
                        disabled={!inputText.trim()}
                      >
                        <PiPaperPlaneTiltBold className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Chatting;
