import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthorBlock } from '@/components/AuthorBlock';

describe('AuthorBlock (Month 2 #3 author/entity block)', () => {
  it('shows photo, name, role and Saudi Arabia', () => {
    render(
      <MemoryRouter>
        <AuthorBlock />
      </MemoryRouter>,
    );
    expect(screen.getByAltText(/Injamul Hoque — Web Developer, SEO and AI Expert in Saudi Arabia/)).toBeTruthy();
    expect(screen.getByText('Injamul Hoque')).toBeTruthy();
    expect(screen.getByText('Web Developer, SEO and AI Expert')).toBeTruthy();
    expect(screen.getByText(/Saudi Arabia — serving clients nationwide/)).toBeTruthy();
  });

  it('links the same profiles as the schema sameAs list, with rel="me"', () => {
    render(
      <MemoryRouter>
        <AuthorBlock />
      </MemoryRouter>,
    );
    const expected = [
      'https://github.com/ihmunna1234',
      'https://www.linkedin.com/in/injamul-hoque-164988224',
      'https://www.facebook.com/profile.php?id=100068977550578',
      'https://www.instagram.com/ihmunna212/',
      'https://x.com/ihmunna212',
    ];
    for (const href of expected) {
      const link = document.querySelector(`a[href="${href}"]`);
      expect(link, href).toBeTruthy();
      expect(link?.getAttribute('rel')).toContain('me');
      expect(link?.getAttribute('target')).toBe('_blank');
    }
    expect(screen.getByRole('link', { name: /Start a project/ }).getAttribute('href')).toBe('/contact');
  });
});
