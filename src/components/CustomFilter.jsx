import { Input, Select } from "antd";
import React, { useEffect } from "react";

const CustomFilterDropdown = ({
  setSelectedKeys = () => {},
  selectedKeys,
  confirm = () => {},
  clearFilters = () => {},
  items = [],
}) => {
  const onChange = (value) => {
    setSelectedKeys(value);
    confirm();
  };
  return (
    <div style={{ padding: 8 }}>
      <div>
        <Select
          onChange={onChange}
          value={selectedKeys.length > 0 ? selectedKeys : ""}
        >
          {items.map((item) => {
            return (
              <Select.Option value={item?.val || ""}>
                {item?.text || ""}
              </Select.Option>
            );
          })}
        </Select>
      </div>
    </div>
  );
};

const CustomFilterInput = ({
  setSelectedKeys = () => {},
  selectedKeys,
  confirm = () => {},
  clearFilters = () => {},
  placeholder = "",
}) => {
  const [inputValue, setInputValue] = React.useState("");

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      setSelectedKeys(inputValue);
      confirm();
    }, 500);

    return () => {
      clearTimeout(debounceTimeout);
    };
  }, [inputValue]);

  const onChange = (e) => {
    const { value } = e.target;
    setInputValue(value);
  };

  // const handleSearch = () => {
  //   setSelectedKeys(inputValue);
  //   confirm();
  // };

  const handleReset = () => {
    setInputValue("");
    setSelectedKeys([]);
    clearFilters();
  };

  return (
    <div style={{ padding: 8 }}>
      <div>
        <Input
          value={inputValue}
          onChange={onChange}
          // onPressEnter={handleSearch}
          placeholder={placeholder}
          allowClear
        />
      </div>
    </div>
  );
};

export { CustomFilterDropdown, CustomFilterInput };
