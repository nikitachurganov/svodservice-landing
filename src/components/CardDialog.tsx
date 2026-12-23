import type { MouseEvent, ReactNode } from 'react';

export function dialogTrigger(id: string) {
  return {
    'aria-controls': id,
    'aria-haspopup': 'dialog' as const,
    onClick: () => document.querySelector<HTMLDialogElement>('dialog#' + id)?.showModal(),
  };
}

export function closeDialog(event: MouseEvent<HTMLElement>) {
  event.currentTarget.closest('dialog')?.close();
}

export function CardDialog({ id, className, children, onClose }: {
  id: string;
  className: string;
  children: ReactNode;
  onClose?: () => void;
}) {
  return (
    <dialog
      id={id}
      className={'card-dialog ' + className}
      aria-labelledby={id + '-title'}
      onClose={onClose}
      onClick={event => {
        // The inner wrapper includes the padding, so only backdrop clicks target the dialog.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="card-dialog__body">{children}</div>
    </dialog>
  );
}
