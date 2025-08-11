import { VirtualScroller } from 'primereact/virtualscroller';
import React, { useState, useEffect, useRef, useMemo } from 'react';
// import { ChevronDown, X } from 'lucide-react';
import { Checkbox } from 'primereact/checkbox';
import { RadioButton } from 'primereact/radiobutton';

const virtualScrollerItemHeight = 30

function getLabelFromValue(options, value) {
  return (options.filter(x => x.value == value)[0] || {}).label || ""
}

// --- MultipleSelector Component ---
/**
 * A versatile multiple selector component.
 * @param {object[]} options - Array of options. e.g., [{ label: 'Apple', value: 'apple', group: 'Fruits' }]
 * @param {string|string[]} value - The current value(s) of the selector.
 * @param {function} onChange - Callback function when the value changes.
 * @param {boolean} [isMultiple=false] - Allows multiple selections if true.
 * @param {string} [placeholder='Select...'] - Placeholder text.
 * @param {string} [groupBy] - The key in the option object to group by.
 */
const MyMultipleSelector = ({
  options,
  value,
  onChange,
  isMultiple = false,
  placeholder = 'Select...',
  groupBy,
  showMaxLabels,
  showCheviron = true,
  showSearch = true,
  centerText = false,
  style = {},
  onClose,

  addEpAndUp = false // use case specific
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedGroups, setExpandedGroups] = useState({});
  const wrapperRef = useRef(null);
  const searchBoxRef = useRef(null)


  useEffect(() => {
    // 3. If the modal is open and the input element exists, focus it
    if (isOpen && searchBoxRef.current) {
      searchBoxRef.current.focus();
    }
    // console.log('onClose');
    // console.log(onClose);
  }, [isOpen]);


  // --- Effects ---
  // Effect to handle clicks outside the component to close the dropdown.
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("")
        if (onClose && !isOpen) {
          onClose();
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef, onClose]);

  // Initialize all groups as expanded by default
  useEffect(() => {
    if (groupBy) {
      const initialExpansionState = options.reduce((acc, option) => {
        const groupName = option[groupBy] || 'Uncategorized';
        if (!acc[groupName]) {
          acc[groupName] = true; // Default to expanded
        }
        return acc;
      }, {});
      setExpandedGroups(initialExpansionState);
    }
  }, [options, groupBy]);


  // --- Memoized Calculations ---
  // Memoize filtered options to prevent recalculation on every render.
  const filteredOptions = useMemo(() => {
    let o = options.filter(option =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    )
    if (isMultiple) {
      o = o.sort((a, b) => {
        const selected = value || []
        const aSelected = selected.includes(a.value);
        const bSelected = selected.includes(b.value);
        return bSelected - aSelected;
      });
    }
    if (addEpAndUp) {
      const hasEp = o.filter(item => item.label.startsWith("ep_") && item.label.includes(searchTerm)).length > 0
      const hasUp = o.filter(item => item.label.startsWith("up_") && item.label.includes(searchTerm)).length > 0
      if (!hasEp) {
        o.push({ label: "ep_" + searchTerm, value: "ep_" + searchTerm, group: "Event param" })
      }
      if (!hasUp) {
        o.push({ label: "up_" + searchTerm, value: "up_" + searchTerm, group: "User property" })
      }
    }
    return o
  }, [options, searchTerm, isOpen, addEpAndUp]);

  // Memoize grouped items for the virtual scroller.
  const groupedItems = useMemo(() => {
    if (!groupBy) {
      return filteredOptions.map(item => ({ ...item, type: 'item' }));
    }

    const groups = filteredOptions.reduce((acc, option) => {
      const groupName = option[groupBy] || 'Uncategorized';
      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(option);
      return acc;
    }, {});

    let result = [];
    for (const groupName in groups) {
      result.push({ type: 'group', label: groupName, groupType: groupName });
      if (expandedGroups[groupName]) {
        result.push(...groups[groupName].map(item => ({ ...item, type: 'item', groupType: groupName })));
      }
    }
    return result;
  }, [filteredOptions, groupBy, expandedGroups]);

  // Memoize selected labels for display.
  const selectedLabels = useMemo(() => {
    if (!value || value.length === 0) return [];
    const valueSet = new Set(Array.isArray(value) ? value : [value]);
    return options
      .filter(opt => valueSet.has(opt.value))
      .map(opt => opt.label);
  }, [value, options]);

  // --- Event Handlers ---
  const handleSelect = (optionValue) => {
    if (isMultiple) {
      const newValue = Array.isArray(value) ? [...value] : [];
      const index = newValue.indexOf(optionValue);
      if (index > -1) {
        newValue.splice(index, 1); // Deselect
      } else {
        newValue.push(optionValue); // Select
      }
      onChange(newValue);
    } else {
      onChange(optionValue);
      setIsOpen(false); // Close dropdown on selection for single mode
      // setSearchTerm(getLabelFromValue(options, optionValue))
    }
    setSearchTerm('');
  };

  const handleRemove = (e, itemValue) => {
    // e.stopPropagation(); // Prevent dropdown from opening
    if (isMultiple) {
      onChange(value.filter(v => v !== itemValue));
    } else {
      onChange(undefined);
      setSearchTerm("")
    }
  };

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  // --- Render Logic ---
  const renderValue = () => {
    // if (searchTerm) {
    //   return null; // Don't show selected items when searching
    // }
    if (selectedLabels.length == 0 && !isOpen) {
      return <span className="text-gray-400">{placeholder}</span>;
    }
    if (isMultiple) {
      return (
        <div className="flex flex-wrap gap-1">
          {selectedLabels.slice(0, showMaxLabels).map((label, index) => {
            const correspondingValue = (Array.isArray(value) ? value : [value])[index];
            return (
              <div key={label} className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap">
                {label}
                <button
                  type="button"
                  onClick={(e) => handleRemove(e, correspondingValue)}
                  className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center"
                  style={{ minWidth: 'unset', minHeight: 'unset' }}
                >
                  ╳
                </button>
              </div>
            );
          })}
          {selectedLabels.length > showMaxLabels &&
            <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
              +{selectedLabels.length - showMaxLabels}
            </div>
          }
        </div>
      );
    } else {
      if (value) {
        return <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap">
          {getLabelFromValue(options, value)}
          <button
            type="button"
            onClick={(e) => handleRemove(e, value)}
            className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center"
            style={{ minWidth: 'unset', minHeight: 'unset' }}
          >
            ╳
          </button>
        </div>
      }
    }
    // return <span className="text-gray-800">"No Value"</span>;
  };

  return (
    <div className="relative font-sans w-full" ref={wrapperRef} >
      {/* --- Input Display Area --- */}
      <div
        style={style}
        className="w-full bg-white border border-gray-300 rounded-lg shadow-sm flex items-center justify-between p-2 cursor-pointer min-h-[42px]"
        onClick={() => setIsOpen(true)}
      >
        <div className={`overflow-hidden flex-grow flex flex-wrap items-center gap-2 ${centerText ? 'justify-center' : 'justify-start'}`}>
          {renderValue()}
          {isOpen && showSearch &&
            <input
              ref={searchBoxRef}
              type="text"
              value={searchTerm}
              onChange={(e) => { setIsOpen(true); setSearchTerm(e.target.value) }}
              // placeholder={selectedLabels.length > 0 ? '' : placeholder}
              placeholder='Search...'
              className="flex-grow bg-transparent rounded p-0 border-0 outline-none ring-0 w-[60px]"
            />
          }
        </div>
        {showCheviron && (isOpen ?
          <div className='ml-4 pi pi-chevron-up'></div>
          : <div className='ml-4 pi pi-chevron-down'></div>)
        }
      </div>

      {/* --- Dropdown Panel --- */}
      {isOpen && (
        <div className="absolute z-99 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
          <div className="p-2">
            <VirtualScroller
              items={groupedItems}
              itemSize={virtualScrollerItemHeight}
              style={{ height: '240px' }}
              itemTemplate={(item) => {
                if (item.type === "group") {
                  const expanded = expandedGroups[item.groupType];
                  return (
                    <button
                      type="button"
                      className={`flex items-center gap-2 px-2 py-1 rounded font-semibold text-gray-700 bg-gray-50 hover:bg-blue-50 transition w-full`}
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleGroup(item.groupType)}
                    >
                      <span className={item.groupType === "custom" ? "text-pink-500" : "text-blue-500"}>
                        {expanded ? "▼" : "▶"}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                }
                // Render event item
                const isSelected = isMultiple ? value?.includes(item.value) : value === item.value;
                const isCustom = item.groupType === 'Custom Cars';
                return (
                  <label key={item.value} className={`${isSelected ? "bg-blue-50" : ""} h-[${virtualScrollerItemHeight}px] flex items-center gap-2 cursor-pointer rounded hover:bg-${item.groupType === "custom" ? "pink" : "blue"}-50 px-2 py-1 transition w-full`}>
                    {isMultiple ? <Checkbox
                      checked={isSelected}
                      onChange={e => item.value == value ? handleRemove(e, item.value) : handleSelect(item.value)}
                      className={item.groupType === "custom" ? "accent-pink-500" : "accent-blue-500"}
                    />
                      : <input
                        type='radio'
                        checked={isSelected}
                        // onClick={e => handleSelect(item.value)}
                        onChange={e => handleSelect(item.value)}
                      />
                    }
                    <span className={`truncate max-w-[180px] text-sm`} title={item.label}>{item.label}</span>
                  </label>
                );
              }}
            />
          </div>
        </div>
      )
      }
    </div >
  );
};

export default MyMultipleSelector