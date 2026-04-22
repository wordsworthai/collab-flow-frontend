import React from 'react';
import { Oval } from 'react-loader-spinner';

interface LoaderProps {
  height?: number;
  width?: number;
  color?: string;
  secondaryColor?: string;
  strokeWidth?: number;
  strokeWidthSecondary?: number;
  visible?: boolean;
  ariaLabel?: string;
}

const Loader: React.FC<LoaderProps> = ({
  height = 40,
  width = 40,
  color = "#fff",
  secondaryColor = "#fff",
  strokeWidth = 2,
  strokeWidthSecondary = 2,
  visible = true,
  ariaLabel = "oval-loading",
}) => {
  return (
    <Oval
      height={height}
      width={width}
      color={color}
      visible={visible}
      ariaLabel={ariaLabel}
      secondaryColor={secondaryColor}
      strokeWidth={strokeWidth}
      strokeWidthSecondary={strokeWidthSecondary}
    />
  );
};

export default Loader;
