import FeedbackForm from "./FeedbackForm";
import SQLViewer from "./SQLViewer";
import ResultTable from "./ResultTable";
import { useRef, useState } from "react";
import { Button } from "primereact/button";
import { TabView, TabPanel } from "primereact/tabview";

export default function Message({ message, onFeedback }) {
  const isSystem = (message.sender || "").toLowerCase() === "system";
  const content = message.content || message.text || "";
  const [showFeedback, setShowFeedback] = useState(false);
  const isGenerating =
    isSystem &&
    !message.generated_sql &&
    !message.query_result &&
    (!content || content === "");

  // Only show feedback for real backend messages (not optimistic, not UUID)
  const isBackendMessage =
    typeof message.id === "number" && !message.optimistic;

  return (
    <div className="mb-4 flex w-full">
      <div
        className={
          `w-full bg-white rounded shadow-sm p-4 ` +
          (isSystem
            ? "border-l-4 border-blue-400"
            : "border-l-4 border-gray-300")
        }
        style={{ minWidth: 0 }}
      >
        <div className="flex items-center mb-2">
          <span
            className={`font-bold ${
              isSystem ? "text-blue-600" : "text-gray-600"
            }`}
          >
            {isSystem ? "System" : "User"}
          </span>
          <span className="ml-2 text-sm text-gray-400">
            {message.timestamp || message.created_at
              ? new Date(
                  message.timestamp || message.created_at
                ).toLocaleString()
              : ""}
          </span>
        </div>
        <div className="mb-2 whitespace-pre-line text-base min-h-[1.5em]">
          {content || (
            <span className="text-gray-400 italic">(no message)</span>
          )}
        </div>
        {isSystem && (
          <div className="mt-3">
            {isGenerating ? (
              <div className="text-gray-400 italic">Generating...</div>
            ) : (
              <TabView>
                <TabPanel header="SQL">
                  <SQLViewer sql={message.generated_sql} />
                </TabPanel>
                <TabPanel header="Result Table">
                  <ResultTable data={message.query_result} />
                </TabPanel>
              </TabView>
            )}
          </div>
        )}
        {isSystem && (
          <div className="flex justify-between mt-2 flex gap-2 items-center">
            {/* Show metadata */}
            <div className="flex gap-2">
              {message.metadata && (
                <>
                  {Object.entries(message.metadata).map(([key, value]) => {
                    const keyMap = {
                      token_count: `Tokens: ${value}`,
                      response_time: `Time: ${
                        typeof value === "number" ? value.toFixed(2) : value
                      }s`,
                      gb_billed: `GB billed: ${value}`,
                    };
                    return keyMap[key] ? (
                      <span
                        key={key}
                        className="text-sm text-indigo-500 border-r-2 pr-2 border-gray-200"
                      >
                        {keyMap[key]}
                      </span>
                    ) : null;
                  })}
                </>
              )}
            </div>
            {isBackendMessage && (
              <>
                <Button
                  label="Feedback"
                  size="small"
                  className="p-button-sm"
                  onClick={() => setShowFeedback(true)}
                />
                <FeedbackForm
                  visible={showFeedback}
                  onHide={() => setShowFeedback(false)}
                  onSubmit={(fb) => {
                    onFeedback && onFeedback({ ...fb, messageId: message.id });
                    setShowFeedback(false);
                  }}
                  messageId={message.id}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
