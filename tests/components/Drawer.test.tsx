import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Drawer } from '../../src/components/Drawer/Drawer';

const renderDrawer = () => {
  const onClose = vi.fn();
  render(
    <Drawer isOpen onClose={onClose} lockBodyScroll={false}>
      <p>Drawer content</p>
    </Drawer>,
  );
  const dialog = screen.getByRole('dialog');
  const overlay = dialog.previousElementSibling as HTMLElement;
  return { onClose, dialog, overlay, content: screen.getByText('Drawer content') };
};

describe('Drawer overlay', () => {
  it('closes when the press starts and ends on the overlay', () => {
    const { onClose, overlay } = renderDrawer();
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close when a press starts inside the drawer and is released over the overlay', () => {
    const { onClose, overlay, content } = renderDrawer();
    fireEvent.pointerDown(content);
    fireEvent.click(overlay);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores an overlay click with no press on the overlay, and clicks inside the drawer', () => {
    const { onClose, overlay, dialog } = renderDrawer();
    fireEvent.click(overlay);
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });
});
