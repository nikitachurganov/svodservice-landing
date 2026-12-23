// Keep Russian prepositions and single-letter conjunctions with the next word.
const shortWord = /(?<=^|[\s(«„“"])(а|и|в|во|к|ко|о|об|обо|с|со|у|без|безо|для|до|за|из|изо|из-за|из-под|на|над|надо|от|ото|по|под|подо|при|про|перед|передо|через|между|после|около|вне|кроме|против|среди) /giu;

function formatText(child: unknown) {
  return typeof child === 'string' ? child.replace(shortWord, '$1\u00a0') : child;
}

// Only format JSX text children. Leave attributes, form values and API data intact.
const literalTags = new Set(['textarea', 'input', 'option', 'code', 'pre', 'script', 'style']);

export function withTypography(type: unknown, props: unknown) {
  if (typeof type === 'string' && literalTags.has(type)) return props;
  if (!props || typeof props !== 'object' || !('children' in props)) return props;
  const { children } = props;
  if (Array.isArray(children)) {
    return children.some(child => typeof child === 'string') ? { ...props, children: children.map(formatText) } : props;
  }
  const formatted = formatText(children);
  return formatted === children ? props : { ...props, children: formatted };
}
