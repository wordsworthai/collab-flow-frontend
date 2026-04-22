import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  isOpen?: boolean;
}

const Accordion: React.FC<AccordionProps> = ({
  title,
  children,
  isOpen = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(isOpen);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="accordion">
      <div className="accordion-header" onClick={handleToggle}>
        <h4 style={{ overflow: "hidden" }}>{title.split("__").pop()}</h4>
        <span>{isExpanded ? <FaChevronUp /> : <FaChevronDown />}</span>
      </div>
      {isExpanded && <div className="accordion-body">{children}</div>}
    </div>
  );
};

export default Accordion;
