import { themed, type IconProps } from "@tamagui/helpers-icon";
import { memo, type JSX } from "react";
import { Path, Svg, type SvgProps } from "react-native-svg";

export const GoogleMark: (props: IconProps) => JSX.Element = themed(
  memo(function GoogleMark(props: IconProps) {
    const {
      color = "black",
      size = 18,
      ...otherProps
    } = props as SvgProps & {
      color?: string;
      size?: number;
    };

    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...otherProps}>
        <Path
          d="M21.35 11.1H12v2.95h5.35c-.25 1.4-1.05 2.6-2.25 3.4-.95.65-2.2 1.05-3.1 1.05-2.45 0-4.55-1.65-5.3-3.9-.2-.6-.3-1.25-.3-1.9s.1-1.3.3-1.9c.75-2.25 2.85-3.9 5.3-3.9 1.35 0 2.55.45 3.5 1.35l2.15-2.15C16.2 4.75 14.3 4 12 4 8.65 4 5.75 5.9 4.35 8.7c-.6 1.2-.95 2.55-.95 4s.35 2.8.95 4c1.4 2.8 4.3 4.7 7.65 4.7 2.3 0 4.25-.75 5.65-2.05 1.65-1.5 2.6-3.75 2.6-6.45 0-.6-.05-1.2-.15-1.8z"
          fill={color}
        />
      </Svg>
    );
  })
);
