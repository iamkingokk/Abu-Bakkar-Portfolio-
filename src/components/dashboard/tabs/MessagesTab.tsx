import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { Mail, MailOpen, Trash2, Reply, Clock, Tag } from 'lucide-react';
import { ContactMessage } from '../../../types';

export const MessagesTab: React.FC = () => {
  const { data, markMessageRead, deleteMessage } = usePortfolio();
  const { messages } = data;

  const [selectedId, setSelectedId] = useState<string | null>(
    messages && messages.length > 0 ? messages[0].id : null
  );

  useEffect(() => {
    if (!selectedId && messages && messages.length > 0) {
      setSelectedId(messages[0].id);
    }
  }, [messages, selectedId]);

  const selectedMsg: ContactMessage | null =
    messages?.find((m) => m.id === selectedId) || (messages && messages.length > 0 ? messages[0] : null);

  const handleSelectMessage = (msg: ContactMessage) => {
    setSelectedId(msg.id);
    if (!msg.read) {
      markMessageRead(msg.id, true);
    }
  };

  const handleToggleRead = (id: string, currentRead: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    markMessageRead(id, !currentRead);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMessage(id);
    if (selectedId === id) {
      const remaining = messages.filter((m) => m.id !== id);
      setSelectedId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const unreadCount = messages?.filter((m) => !m.read).length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#0071e3] dark:text-[#2997ff]" />
            <span>Messages Inbox</span>
          </h2>
          <p className="text-xs text-[#52525b] dark:text-[#98989d] mt-1">
            Inquiries submitted via your portfolio contact form.
          </p>
        </div>

        {messages && messages.length > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-inset text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]">
            <span>{messages.length} total</span>
            {unreadCount > 0 && (
              <>
                <span className="opacity-30">&middot;</span>
                <span className="text-[#0071e3] dark:text-[#2997ff] font-semibold">
                  {unreadCount} unread
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {messages && messages.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Message List */}
          <div className="lg:col-span-5 glass-inset rounded-[1.5rem] overflow-hidden divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {messages.map((msg) => {
              const isSelected = selectedMsg?.id === msg.id;
              return (
                <div
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  className={`p-4 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#0071e3]/[0.12] dark:bg-[#2997ff]/[0.16]'
                      : msg.read
                        ? 'bg-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                        : 'bg-[#0071e3]/[0.05] dark:bg-[#2997ff]/[0.07] hover:bg-[#0071e3]/[0.09]'
                  }`}
                >
                  <div className="space-y-1 overflow-hidden flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!msg.read && (
                          <span className="w-2 h-2 rounded-full bg-[#0071e3] dark:bg-[#2997ff] shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            !msg.read
                              ? 'text-[#1d1d1f] dark:text-white font-semibold'
                              : 'text-[#3a3a40] dark:text-[#d2d2d7] font-medium'
                          }`}
                        >
                          {msg.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#6e6e73] dark:text-[#8e8e93] shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="text-xs text-[#0071e3] dark:text-[#2997ff] truncate font-medium">
                      {msg.subject || msg.category}
                    </div>
                    <p className="text-[11.5px] text-[#52525b] dark:text-[#98989d] truncate">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <button
                      type="button"
                      onClick={(e) => handleToggleRead(msg.id, msg.read, e)}
                      className="p-1.5 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.1] text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
                      title={msg.read ? 'Mark as unread' : 'Mark as read'}
                    >
                      {msg.read ? (
                        <MailOpen className="w-3.5 h-3.5" />
                      ) : (
                        <Mail className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(msg.id, e)}
                      className="p-1.5 rounded-full hover:bg-red-500/15 text-[#6e6e73] dark:text-[#8e8e93] hover:text-red-500 transition-colors"
                      title="Delete message"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message Reader Pane */}
          <div className="lg:col-span-7 glass-inset rounded-[1.5rem] p-5 sm:p-6 space-y-5">
            {selectedMsg ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-black/[0.07] dark:border-white/[0.09]">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em]">
                      {selectedMsg.subject || selectedMsg.category}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525b] dark:text-[#98989d]">
                      <span className="text-[#1d1d1f] dark:text-[#f5f5f7] font-medium">
                        {selectedMsg.name}
                      </span>
                      <span>&middot;</span>
                      <a
                        href={`mailto:${selectedMsg.email}`}
                        className="font-mono text-[#0071e3] dark:text-[#2997ff] hover:underline break-all"
                      >
                        {selectedMsg.email}
                      </a>
                    </div>
                  </div>

                  <a
                    href={`mailto:${selectedMsg.email}?subject=Re: ${encodeURIComponent(
                      selectedMsg.subject || selectedMsg.category
                    )}&body=${encodeURIComponent(`Hi ${selectedMsg.name},\n\nThank you for reaching out!\n\n`)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.3)] shrink-0 transition-all active:scale-95"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Reply via Email</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[#52525b] dark:text-[#98989d]">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-card text-[#0071e3] dark:text-[#2997ff] font-medium">
                    <Tag className="w-3 h-3" />
                    {selectedMsg.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="w-3 h-3" />
                    {new Date(selectedMsg.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white/65 dark:bg-black/35 border border-black/[0.06] dark:border-white/[0.08] text-[#1d1d1f] dark:text-[#e5e5ea] text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedMsg.message}
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-[#6e6e73] dark:text-[#8e8e93] text-xs">
                Select a message to read its contents.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-[1.5rem] glass-inset space-y-3">
          <div className="w-12 h-12 rounded-2xl glass-card mx-auto flex items-center justify-center text-[#0071e3] dark:text-[#2997ff]">
            <Mail className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            Your Inbox is Empty
          </div>
          <p className="text-xs text-[#52525b] dark:text-[#98989d] max-w-sm mx-auto leading-relaxed">
            When visitors or recruiters send messages through your contact form, they will appear right here for quick review and email replies.
          </p>
        </div>
      )}
    </div>
  );
};
