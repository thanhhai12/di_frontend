import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { Toast } from "primereact/toast";
import ConfirmDialog from "../Common/ConfirmDialog";
import { useSelector } from "react-redux";
import ThreadsPanel from "./components/ThreadsPanel";
import ChatPanel from "./components/ChatPanel";
import useThreads from "./hooks/useThreads";
import useMessages from "./hooks/useMessages";
import useText2SQL from "./hooks/useText2SQL";
import useFeedback from "./hooks/useFeedback";

/**
 * Text2SQL main container
 */
function Text2SQL() {
  const toast = useRef(null);
  // Get user ID from Redux
  const userId = useSelector((state) => state.user.userProfile?.id);
  const {
    threads,
    loading: threadsLoading,
    refresh: refreshThreads,
    create: createThread,
    update,
    remove,
  } = useThreads();
  const [activeThread, setActiveThread] = useState(null);
  // State for delete confirmation dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [threadToDelete, setThreadToDelete] = useState(null);
  // Inline editing state for thread names
  const [editingThreadId, setEditingThreadId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Start editing a thread name
  const handleEditThread = (thread) => {
    setEditingThreadId(thread.id);
    setEditingTitle(thread.title || "");
  };

  // Save thread name
  const handleEditThreadSave = async (thread) => {
    if (!editingTitle.trim() || thread.title === editingTitle) {
      setEditingThreadId(null);
      setEditingTitle("");
      return;
    }
    await update(thread.id, { title: editingTitle }, "PATCH");
    if (activeThread?.id === thread.id) {
      setActiveThread({ ...activeThread, title: editingTitle });
    }
    setEditingThreadId(null);
    setEditingTitle("");
  };

  // Cancel editing
  const handleEditThreadCancel = () => {
    setEditingThreadId(null);
    setEditingTitle("");
  };
  // Local state for optimistic messages when creating a new thread
  const [localMessages, setLocalMessages] = useState(null);
  const {
    messages,
    next,
    loadMore,
    loading: messagesLoading,
    refresh: refreshMessages,
    create,
    optimisticAdd,
    optimisticUpdate,
  } = useMessages(activeThread?.id);
  const { ask, loading: asking } = useText2SQL();
  const { send: sendFeedback } = useFeedback();

  const handleSelectThread = (thread) => {
    // If thread is null (e.g. New Thread), always allow
    if (!thread) {
      setActiveThread(null);
      setLocalMessages(null);
      return;
    }
    if (!activeThread || activeThread.id !== thread.id) {
      setActiveThread(thread);
      setLocalMessages(null); // Clear local messages when switching threads
      setTimeout(() => {
        refreshMessages();
      }, 0);
    }
  };

  // Show confirm dialog before deleting
  const handleDeleteThread = (thread) => {
    setThreadToDelete(thread);
    setShowDeleteDialog(true);
  };

  // Actually delete after confirmation
  const confirmDeleteThread = async () => {
    if (!threadToDelete) return;
    await remove(threadToDelete.id);
    if (activeThread?.id === threadToDelete.id) {
      setActiveThread(null);
    }
    setShowDeleteDialog(false);
    setThreadToDelete(null);
  };

  // Enhanced handleAsk to support retry (optionally pass sysLocalId to update the same message)
  const handleAsk = async (
    question,
    passedUserId,
    threadIdOverride = null,
    sysLocalIdOverride = null
  ) => {
    let threadId = threadIdOverride || activeThread?.id;
    const effectiveUserId = passedUserId || userId;
    let isNewThread = false;

    if (!threadId) {
      isNewThread = true;
      const newThread = await createThread({
        title: question.slice(0, 40),
        user: effectiveUserId,
      });
      threadId = newThread.id;
      setActiveThread(newThread);
      setLocalMessages(null); // Clear any previous local messages
      await refreshThreads();
    }

    // Create message objects
    const userLocalId = uuidv4();
    const userMessage = {
      id: userLocalId,
      localId: userLocalId,
      sender: "USER",
      content: question,
      created_at: new Date().toISOString(),
      optimistic: true,
    };

    // Always generate a new UUID for system message on retry to avoid duplicate keys
    const sysLocalId = uuidv4();
    const systemMessage = {
      id: sysLocalId,
      localId: sysLocalId,
      sender: "SYSTEM",
      content: "Generating...",
      created_at: new Date().toISOString(),
      optimistic: true,
    };

    if (!isNewThread) {
      optimisticAdd(userMessage);
      optimisticAdd(systemMessage);
      setLocalMessages(null); // Use hook messages for existing threads
    } else {
      // For new threads, show optimistic messages immediately
      setLocalMessages([userMessage, systemMessage]);
    }

    // Call backend without blocking the UI
    ask(question, threadId, effectiveUserId)
      .then(() => {
        // Refresh messages (will replace optimistic with real) after backend completes
        refreshMessages();
        if (isNewThread) {
          setLocalMessages(null); // Clear local messages so actual messages show
        }
      })
      .catch((error) => {
        console.error("Error processing message:", error);
        // Helper to render retry link
        const getRetryContent = (question, threadId) => {
          return (
            <>
              Error generating response. Please{" "}
              <a
                href="#"
                style={{
                  color: "#2563eb",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handleAsk(question, userId, threadId);
                }}
              >
                try again.
              </a>
            </>
          );
        };

        if (!isNewThread) {
          // Remove the previous SYSTEM message and add a new one with a new UUID
          optimisticUpdate(systemMessage.localId, {
            content: getRetryContent(question, threadId),
          });
        } else {
          setLocalMessages((prev) => {
            if (!prev) return null;
            // Remove all SYSTEM messages and duplicate USER messages for this question
            const filtered = prev.filter(
              (m) =>
                m.sender !== "SYSTEM" &&
                !(m.sender === "USER" && m.content === question)
            );
            // Add a new USER message and a new SYSTEM message with new UUIDs
            const newUserId = uuidv4();
            const newSysId = uuidv4();
            return [
              ...filtered,
              {
                id: newUserId,
                localId: newUserId,
                sender: "USER",
                content: question,
                created_at: new Date().toISOString(),
                optimistic: true,
              },
              {
                id: newSysId,
                localId: newSysId,
                sender: "SYSTEM",
                content: getRetryContent(question, threadId),
                created_at: new Date().toISOString(),
                optimistic: true,
              },
            ];
          });
        }
      });
  };
  // When messages from the hook update (after backend returns), override localMessages
  useEffect(() => {
    if (localMessages && messages && messages.length > 0) {
      setLocalMessages(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, activeThread?.id]);

  const handleFeedback = async (payload) => {
    // Map frontend fields to backend fields
    const { rating, comment, messageId } = payload;
    // Only send numeric backend IDs
    let backendMessageId = messageId;
    if (
      typeof backendMessageId === "string" &&
      backendMessageId.includes("-")
    ) {
      // Looks like a UUID, do not send
      toast.current?.show({
        severity: "warn",
        summary: "Feedback not sent",
        detail:
          "Please wait for the message to be saved before sending feedback.",
        life: 2500,
      });
      return;
    }
    await sendFeedback({
      rating,
      comment,
      message: backendMessageId,
      user: userId,
    });
    toast.current?.show({
      severity: "success",
      summary: "Feedback sent",
      detail: "Thank you for your feedback!",
      life: 2500,
    });
  };

  return (
    <>
      <Toast ref={toast} position="top-right" />
      <div className="w-full bg-white rounded-lg flex h-[calc(100vh-112px)] gap-4 min-h-0 flex-1">
        {/* Left column: Threads Panel */}
        <aside className="h-full w-80 flex-shrink-0 overflow-auto">
          <div className="flex flex-col">
            <ThreadsPanel
              threads={threads}
              selectedThreadId={activeThread?.id}
              onSelect={handleSelectThread}
              onDelete={handleDeleteThread}
              onEdit={handleEditThread}
              editingThreadId={editingThreadId}
              editingTitle={editingTitle}
              setEditingTitle={setEditingTitle}
              onEditSave={handleEditThreadSave}
              onEditCancel={handleEditThreadCancel}
              loading={threadsLoading}
            />
            <ConfirmDialog
              visible={showDeleteDialog}
              onHide={() => {
                setShowDeleteDialog(false);
                setThreadToDelete(null);
              }}
              onConfirm={confirmDeleteThread}
              title="Delete Thread"
              message={
                threadToDelete
                  ? `Are you sure you want to delete "${
                      threadToDelete.title || "Untitled"
                    }"? This action cannot be undone.`
                  : ""
              }
              confirmLabel="Delete"
              cancelLabel="Cancel"
              type="danger"
              loading={false}
            />
          </div>
        </aside>

        {/* Center: Conversation Area */}
        <section className="flex flex-col w-full flex-1 bg-white rounded-md shadow-sm overflow-hidden h-full min-h-0">
          <div className="flex items-center justify-between p-4 border-b-2 border-gray-100">
            <div>
              <div className="text-lg font-base text-slate-900">
                {activeThread?.title || "New thread"}
              </div>
            </div>
          </div>
          {/* Main chat area: scrollable, fills available height */}
          <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
            <ChatPanel
              messages={localMessages !== null ? localMessages : messages}
              onFeedback={handleFeedback}
              onSubmit={handleAsk}
              userId={userId}
              activeThread={activeThread}
              next={next}
              onLoadMore={loadMore}
              loading={messagesLoading}
              loadingMore={messagesLoading}
              style={{ flex: 1, display: "flex", flexDirection: "column" }}
            />
          </div>
        </section>
      </div>
    </>
  );
}
export default Text2SQL;
