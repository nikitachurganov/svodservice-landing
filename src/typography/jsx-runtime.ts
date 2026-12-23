import { jsx as create, jsxs as createMany } from 'react/jsx-runtime';
import { withTypography } from './text';

export { Fragment } from 'react/jsx-runtime';

export const jsx: typeof create = (type, props, key) => create(type, withTypography(type, props), key);
export const jsxs: typeof createMany = (type, props, key) => createMany(type, withTypography(type, props), key);
