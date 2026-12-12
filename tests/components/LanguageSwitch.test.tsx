import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n, { LANGUAGE_STORAGE_KEY } from '../../src/i18n';
import { App } from '../../src/app/App';

describe('LanguageSwitch', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('fr');
  });

  // CT-01
  it('switches every visible label instantly and remembers the choice', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Votre premier album vous attend.',
    );

    await user.click(screen.getByRole('radio', { name: 'Anglais' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Your first album is waiting.',
    );
    expect(screen.getByRole('radio', { name: 'English' })).toHaveAttribute('aria-checked', 'true');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    await user.click(screen.getByRole('radio', { name: 'French' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Votre premier album vous attend.',
    );
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
  });

  // CT-02 (detection order: stored choice first, then browser language)
  it('maps a regional browser language such as en-GB to English', async () => {
    await i18n.changeLanguage('en-GB');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Your first album is waiting.',
    );
  });
});
