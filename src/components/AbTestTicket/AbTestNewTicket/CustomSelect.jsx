
export const togglerTemplate = (node, options) => {
  if (!node) { return }
  const expanded = options.expanded;

  return (
    <button type="button" className="p-tree-toggler p-link" tabIndex={-1} onClick={options.onClick}>
      {expanded ? "-" : "+"}
    </button>
  );
};