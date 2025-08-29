import React from "react";
import Message from "./Message";
import QueryInput from "./QueryInput";
import InsetSpinner from "@/components/InsetSpinner";

export default function ChatPanel({
  messages,
  onFeedback,
  onSubmit,
  userId,
  activeThread,
  next,
  onLoadMore,
  loading = false,
  loadingMore = false,
}) {
  return (
    <div className="flex flex-col h-full flex-1 bg-white rounded-md shadow-sm overflow-hidden relative">
      {(loading || loadingMore) && <InsetSpinner />}
      <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
        <div className="flex-1 overflow-auto pr-2 space-y-4">
          {activeThread && messages.length > 0 ? (
            <>
              {messages.map((m) => (
                <Message key={m.id} message={m} onFeedback={onFeedback} />
              ))}
              {next && (
                <button
                  className="mt-2 px-4 py-2 bg-gray-100 rounded flex items-center gap-2"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore && (
                    <span className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin inline-block"></span>
                  )}
                  Load More
                </button>
              )}
            </>
          ) : (
            <div className="text-gray-400 text-center mt-8 select-none">
              No messages yet. Start a new conversation!
            </div>
          )}
        </div>
      </div>
      <div className="p-0">
        <QueryInput onSubmit={onSubmit} userId={userId} />
      </div>
    </div>
  );
}
