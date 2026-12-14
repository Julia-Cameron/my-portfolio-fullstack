import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Home from './Home';

function renderHome() {
    return renderToStaticMarkup(
        <MemoryRouter>
            <Home />
        </MemoryRouter>
    );
}

describe('Home component', () => {
    it('renders the portfolio introduction and welcome message', () => {
        const html = renderHome();

        expect(html).toContain('Welcome to my portfolio');
        expect(html).toContain('Thanks for visiting! Explore my projects and feel free to connect with me.');
    });

    it('links visitors to the projects and contact pages', () => {
        const html = renderHome();

        expect(html).toMatch(/<a\b[^>]*href="\/projects"[^>]*>View My Work<\/a>/);
        expect(html).toMatch(/<a\b[^>]*href="\/contact"[^>]*>Get in Touch<\/a>/);
    });
});
