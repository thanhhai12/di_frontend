import React, { useState } from "react";
import { VirtualScroller } from "primereact/virtualscroller";
import { Checkbox } from "primereact/checkbox";

const MyMetricPicker = () => {
  const [items] = useState(Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Item ${i}` })));
  const [selectedItems, setSelectedItems] = useState([]);

  const onCheckboxChange = (e, item) => {
    const updatedSelection = e.checked
      ? [...selectedItems, item.id]
      : selectedItems.filter((id) => id !== item.id);
    setSelectedItems(updatedSelection);
  };

  const itemTemplate = (item, options) => {
    return (
      <div
        className="p-d-flex p-ai-center"
        style={{
          padding: "10px",
          borderBottom: "1px solid #ddd",
          background: options.odd ? "#f9f9f9" : "#fff",
        }}
      >
        <Checkbox
          inputId={`checkbox-${item.id}`}
          checked={selectedItems.includes(item.id)}
          onChange={(e) => onCheckboxChange(e, item)}
        />
        <label htmlFor={`checkbox-${item.id}`} style={{ marginLeft: "10px" }}>
          {item.name}
        </label>
      </div>
    );
  };

  return (
    <div style={{ height: "400px", width: "300px", border: "1px solid #ccc" }}>
      <VirtualScroller
        items={items}
        itemSize={50}
        itemTemplate={itemTemplate}
        showLoader
        lazy
        style={{ height: "100%" }}
      />
    </div>
  );
};

export default MyMetricPicker;