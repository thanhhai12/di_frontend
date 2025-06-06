import React from "react";
import { Card } from "primereact/card";
import { Message } from "primereact/message";
import { Divider } from "primereact/divider";

const Form = ({
  title,
  onSubmit,
  onClose,
  loading,
  error,
  children,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
  showCancel = true,
  className = "",
  titleClassName = "sm:text-lg md:text-xl text-gray-900 font-semibold",
  childrenClassName = "",
}) => {
  const header = (
    <div className="text-xl text-bold flex items-center justify-between py-4 border-b border-gray-100">
      <div className="flex items-center space-x-2">
        <div className="w-1 h-8 bg-indigo-500 rounded-full"></div>
        <h2 className={titleClassName}>{title}</h2>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 mr-4 rounded-full hover:bg-red-500 transition-all duration-200 hover:rotate-90"
        >
          <i className="pi pi-times text-sm text-gray-500"></i>
        </button>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose}></div>
      <Card
        className={`w-full max-w-4xl mx-4 relative z-[10000] rounded-xl shadow-2xl bg-white overflow-hidden ${className}`}
        header={header}
        pt={{
          root: { className: "p-0" },
          header: { className: "p-0" },
          content: { className: "p-0" },
          footer: { className: "p-0" },
        }}
      >
        <form onSubmit={onSubmit} className="p-2 space-y-2">
          {error && (
            <div className="animate-slideDown">
              <Message severity="error" text={error} className="w-full" />
            </div>
          )}

          <div className={childrenClassName}>{children}</div>

          <Divider className="my-2" />

          <div className="flex justify-end gap-2 pt-1">
            {showCancel && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center px-3 py-2 border border-gray-200 text-sm font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
              >
                <i className="pi pi-times mr-1.5 text-sm"></i>
                {cancelLabel}
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600"
            >
              {loading ? (
                <>
                  <i className="pi pi-spin pi-spinner mr-1.5 text-sm"></i>
                  <span className="animate-pulse">Processing...</span>
                </>
              ) : (
                <>
                  <i className="pi pi-check-circle mr-1.5 text-sm"></i>
                  {submitLabel}
                </>
              )}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Form;
