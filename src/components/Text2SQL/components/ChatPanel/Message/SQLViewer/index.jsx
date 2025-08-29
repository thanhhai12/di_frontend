/**
 * SQL Viewer using react-code-blocks for syntax highlighting
 */
import { CopyBlock, atomOneDark } from "react-code-blocks";

/**
 * SQLViewer
 * @param {Object} props
 * @param {string} props.sql - SQL text
 */
export default function SQLViewer({ sql = "" }) {
  const content = sql || "/* \n No SQL generated yet \n*/";

  return (
    <div className="rounded-lg">
      <CopyBlock
        text={content}
        language="sql"
        showLineNumbers={false}
        theme={atomOneDark}
        lineNumberContainerStyle={{ padding: "10px" }}
        wrapLongLines
      />
    </div>
  );
}
