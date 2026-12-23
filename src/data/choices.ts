export type ChoiceOptions = { multiple: boolean; options: string[] };
export const oneOf = (...options: string[]): ChoiceOptions => ({ multiple: false, options });
export const severalOf = (...options: string[]): ChoiceOptions => ({ multiple: true, options });
