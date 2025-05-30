import React, { useState } from "react";
import { VirtualScroller } from "primereact/virtualscroller";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";

const MyMetricPicker = ({items, selectedItems, onChange}) => {

  const onCheckboxChange = (e, item) => {
    const updatedSelection = e.checked
      ? [...selectedItems, item.id]
      : selectedItems.filter((id) => id !== item.id);
    onChange(updatedSelection);
  };

  const itemTemplate = (item, options) => {
    return (
      <div
        className="flex items-center"
        style={{
          background: options.odd ? "#f9f9f9" : "#fff",
          fontSize: "13px",
          height: "25px"
        }}
      >
        <Checkbox
          inputId={`checkbox-${item.id}`}
          checked={selectedItems.includes(item.id)}
          onChange={(e) => onCheckboxChange(e, item)}
        />
        <label htmlFor={`checkbox-${item.id}`} className="ml-4">
          {item.name}
        </label>
      </div>
    );
  };

  return (
    <div className="border-1 rounded-xl metric-select">
      <InputText style={{ padding: "0", fontSize: "13px", width:"100%" }} />
      <VirtualScroller
        items={items}
        itemSize={25}
        itemTemplate={itemTemplate}
        showLoader
        lazy
        style={{ height: "320px" }}
      />
    </div>
  );
};

export default MyMetricPicker;