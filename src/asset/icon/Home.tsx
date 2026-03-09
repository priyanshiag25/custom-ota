import React from 'react';
import {Svg, Path, SvgProps} from 'react-native-svg';

const HomeTab = (props: SvgProps) => {
  return (
    <Svg width={23} height={22} viewBox="0 0 23 22" fill="none" {...props}>
      <Path
        d="M21.125 16.5h-.688V8.48a1.374 1.374 0 00-.611-1.145l-7.563-5.042a1.375 1.375 0 00-1.525 0L3.175 7.335a1.375 1.375 0 00-.612 1.144v8.02h-.688a.688.688 0 000 1.376h19.25a.687.687 0 100-1.375zM12.187 11H17v2.062h-4.813V11zm-1.374 2.062H6V11h4.813v2.062zM6 14.437h4.813V16.5H6v-2.063zm6.188 0H17V16.5h-4.813v-2.063z"
        fill={props.fill || '#fff'}
      />
    </Svg>
  );
};

export default HomeTab;
