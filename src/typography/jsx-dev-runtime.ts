import { jsxDEV as create } from 'react/jsx-dev-runtime';
import { withTypography } from './text';

export { Fragment } from 'react/jsx-dev-runtime';

export const jsxDEV: typeof create = (type, props, ...rest) => create(type, withTypography(type, props), ...rest);
