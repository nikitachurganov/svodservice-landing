import { AppButton, type AppButtonProps } from './svod/AppButton';

// The card supplies its own contents and fills a grid cell.
export function TileButton({ className, children, ...props }: AppButtonProps) {
  return (
    <AppButton {...props} type="ghost" className="w-full h-full p-0 border-0 rounded-none whitespace-normal text-left">
      <span className={className}>{children}</span>
    </AppButton>
  );
}
