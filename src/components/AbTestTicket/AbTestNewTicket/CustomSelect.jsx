import Select, { components, createFilter } from 'react-select';

import { CascadeSelect } from 'primereact/cascadeselect';
import { treeData } from './CohortMetric'

export const Option = ({ children, ...props }) => {
  const { onMouseMove, onMouseOver, ...rest } = props.innerProps;
  const newProps = Object.assign(props, { innerProps: rest });
  return (
    <components.Option
      {...newProps}
    >
      <input
        type="checkbox"
        checked={props.isSelected}
      />{" "}
      {children}
    </components.Option>
  );
};

export const CascadeOption = ({ children, ...props }) => {
  const { onMouseMove, onMouseOver, ...rest } = props.innerProps;
  const newProps = Object.assign(props, { innerProps: rest });
  return (
    <components.Option
      {...newProps}
    >
      Hello
      <CascadeSelect onChange={addToCohortMetric} options={treeData}
        optionLabel="label" optionGroupLabel="label"
        optionGroupChildren={['children', 'children', 'children']}
        style={{ width: '200px' }}
        placeholder='Cohort metrics...'
      />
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
    padding: "3px",
    order: 99
  };

  const title = items.join(", ");
  const length = items.length;
  const label = `+ ${length} item${length !== 1 ? "s" : ""} selected`;

  return (
    <div style={style} title={title}>
      {label}
    </div>
  );
};

export const MultiValue = ({ index, getValue, ...props }) => {
  const maxToShow = 3;
  const overflow = getValue()
    .slice(maxToShow)
    .map((x) => x.label);

  return index < maxToShow ? (
    <components.MultiValue {...props} />
  ) : index === maxToShow ? (
    <MoreSelectedBadge items={overflow} />
  ) : null;
};
