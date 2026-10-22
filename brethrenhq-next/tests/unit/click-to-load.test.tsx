// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ClickToLoadEmbed } from '@/components/shared/click-to-load-embed';

describe('Click-to-Load Third-Party Embed Component', () => {
  const dummySrc = 'https://www.figma.com/embed?embed_host=share&url=https://figma.com/test';
  const dummyUrl = 'https://figma.com/test';

  it('Renders disclosure notice and does NOT mount iframe prior to user click', () => {
    const { container } = render(
      <ClickToLoadEmbed
        src={dummySrc}
        title="Test Figma Preview"
        openUrl={dummyUrl}
        providerName="Figma"
      />
    );

    // Verify privacy disclosure text is visible
    expect(
      screen.getByText(/This loads a page from another site, which may set its own cookies/i)
    ).toBeDefined();

    // Verify iframe is NOT in the document initially
    const iframe = container.querySelector('iframe');
    expect(iframe).toBeNull();

    // Verify "Load preview" button and "Open in new tab" link exist
    expect(screen.getByTestId('load-preview-button')).toBeDefined();
    const openLink = screen.getByRole('link', { name: /Open in new tab/i });
    expect(openLink.getAttribute('href')).toBe(dummyUrl);
  });

  it('Mounts the sandboxed iframe after user clicks "Load preview"', () => {
    const { container } = render(
      <ClickToLoadEmbed
        src={dummySrc}
        title="Test Figma Preview"
        openUrl={dummyUrl}
        providerName="Figma"
      />
    );

    const loadButton = screen.getByTestId('load-preview-button');
    fireEvent.click(loadButton);

    // Verify iframe is now mounted
    const iframe = container.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe(dummySrc);
    expect(iframe?.getAttribute('sandbox')).toContain('allow-scripts');
    expect(iframe?.getAttribute('sandbox')).toContain('allow-same-origin');
  });
});
