import React, { useState } from "react";
import { VirtualScroller } from "primereact/virtualscroller";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";

const MyMetricPicker = ({ items, selectedItems, onChange, selectAll, id = "checkbox" }) => {
  const [filterValue, setFilterValue] = useState('');
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(filterValue.toLowerCase())
  );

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
          inputId={`${id}-${item.id}`}
          checked={selectedItems.includes(item.id)}
          onChange={(e) => onCheckboxChange(e, item)}
        />
        <label htmlFor={`${id}-${item.id}`} className="ml-4">
          {item.name}
        </label>
      </div>
    );
  };

  const onSelectAll = (e) => {
    const updatedSelection = e.checked
      ? items.map(item => item.id)
      : [];
    onChange(updatedSelection);
  };

  return (
    <div className="border-1 rounded-xl metric-select">
      <span className="p-input-icon-left w-full relative">
        <i className="pi pi-search absolute right-3 text-gray-300" />
        <InputText
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          style={{ padding: "0", fontSize: "13px", width: "100%" }}
        />
      </span>
      {selectAll &&
        <div
          className="flex items-center"
          style={{
            fontSize: "13px",
            height: "25px"
          }}
        >
          <Checkbox
            inputId={`${id}-selectall`}
            checked={selectedItems.length == items.length}
            onChange={onSelectAll}
          />
          <label htmlFor={""} className="ml-4">
            Select All
          </label>
        </div>
      }
      <VirtualScroller
        items={filteredItems}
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