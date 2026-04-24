import React, { useState, useRef, useEffect } from 'react';
import { FaChevronDown, FaCheck } from 'react-icons/fa';

const FilterDropdown = ({
  label,
  options,
  selectedValues = [],
  onChange,
  placeholder = 'Select options',
  multiple = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOptionClick = (option) => {
    let newSelectedValues;

    if (multiple) {
      if (selectedValues.includes(option.value)) {
        newSelectedValues = selectedValues.filter(val => val !== option.value);
      } else {
        newSelectedValues = [...selectedValues, option.value];
      }
    } else {
      newSelectedValues = selectedValues.includes(option.value) ? [] : [option.value];
      setIsOpen(false);
    }

    onChange(newSelectedValues);
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) {
      return placeholder;
    }

    if (multiple) {
      if (selectedValues.length === 1) {
        const option = options.find(opt => opt.value === selectedValues[0]);
        return option ? option.label : placeholder;
      }
      return `${selectedValues.length} selected`;
    }

    const option = options.find(opt => opt.value === selectedValues[0]);
    return option ? option.label : placeholder;
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-left focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      >
        <span className="block truncate text-gray-900">
          {getDisplayText()}
        </span>
        <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <FaChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-lg py-1 text-base border border-gray-300 overflow-auto focus:outline-none">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-gray-500 text-sm">
              No options available
            </div>
          ) : (
            options.map((option) => (
              <div
                key={option.value}
                onClick={() => handleOptionClick(option)}
                className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-gray-100"
              >
                <div className="flex items-center">
                  {multiple && (
                    <div className="flex items-center mr-2">
                      <div className={`w-4 h-4 border border-gray-300 rounded ${
                        selectedValues.includes(option.value)
                          ? 'bg-primary-600 border-primary-600'
                          : 'bg-white'
                      }`}>
                        {selectedValues.includes(option.value) && (
                          <FaCheck className="w-3 h-3 text-white m-0.5" />
                        )}
                      </div>
                    </div>
                  )}
                  <span className={`block truncate ${
                    selectedValues.includes(option.value)
                      ? 'font-medium text-primary-900'
                      : 'font-normal text-gray-900'
                  }`}>
                    {option.label}
                  </span>
                </div>
                {!multiple && selectedValues.includes(option.value) && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-primary-600">
                    <FaCheck className="w-4 h-4" />
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;