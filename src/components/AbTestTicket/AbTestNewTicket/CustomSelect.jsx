import Select, { components, createFilter } from 'react-select';
import { classNames } from 'primereact/utils';
import { Checkbox } from 'primereact/checkbox';


export const Option = ({ children, ...props }) => {
  const { onMouseMove, onMouseOver, ...rest } = props.innerProps;
  const newProps = Object.assign(props, { innerProps: rest });
  return (
    <components.Option
      {...newProps}
      className='my-option'
    >
      <Checkbox readOnly checked={props.isSelected} />
      {children}
    </components.Option>
  );
};

const MoreSelectedBadge = ({ items }) => {
  const style = {
    marginLeft: "auto",
    background: "#d4eefa",
    borderRadius: "4px",
    fontSize: "11px",
    padding: "4px",
    order: 99
  };

  const title = items.join(", ");
  const length = items.length;
  const label = `+ ${length} `;

  return (
    <div style={style} title={title}>
      {label}
    </div>
  );
};

export const MultiValue = ({ index, getValue, ...props }) => {
  const maxToShow = 1;
  const overflow = getValue()
    .slice(maxToShow)
    .map((x) => x.label);

  return index < maxToShow ? (
    <components.MultiValue {...props} />
  ) : index === maxToShow ? (
    <MoreSelectedBadge items={overflow} />
  ) : null;
};


export const MenuList = ({ onSelectAll, ...props }) => {
  return (
    <div>
      <div onClick={onSelectAll}>
        Select All
      </div>
      <components.MenuList {...props} />
    </div>
  )
};



export const togglerTemplate = (node, options) => {
  if (!node) { return }
  const expanded = options.expanded;

  return (
    <button type="button" className="p-tree-toggler p-link" tabIndex={-1} onClick={options.onClick}>
      {expanded ? "-" : "+"}
    </button>
  );
};