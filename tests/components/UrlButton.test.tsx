import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { UrlButton } from '../../src/components/UrlButton/UrlButton';
import type { UrlButtonUIConfig } from '../../src/types/FeedUIConfig';

const config: UrlButtonUIConfig = {
  text: 'Read more',
  fontSize: 14,
  textColor: '#ffffff',
  backgroundColor: '#000000',
  borderColor: '#ff0000',
  borderRadius: 6,
  paddingX: 10,
  paddingY: 5,
  opacity: 100,
  positionBottom: 0,
};

describe('UrlButton', () => {
  it('renders nothing without a URL', () => {
    const { container } = render(<UrlButton config={config} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the configured label', () => {
    render(<UrlButton config={config} url="https://example.com" />);
    expect(screen.getByRole('button', { name: 'Read more' })).toHaveStyle({ fontSize: '14px', borderRadius: '6px' });
  });

  it('opens the URL in a new tab safely', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<UrlButton config={config} url="https://example.com/article" />);
    fireEvent.click(screen.getByRole('button'));
    expect(open).toHaveBeenCalledWith('https://example.com/article', '_blank', 'noopener,noreferrer');
  });

  it('delegates to onClick instead of opening the URL', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onClick = vi.fn();
    render(<UrlButton config={config} url="https://example.com" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
  });

  it('uses a gradient background when a transition color is set', () => {
    render(<UrlButton config={{ ...config, backgroundColorTransition: '#ffffff' }} url="https://example.com" />);
    expect(screen.getByRole('button').style.background).toContain('linear-gradient');
  });
});
