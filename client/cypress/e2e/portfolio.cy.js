describe('Portfolio public experience', () => {
    it('navigates from the home page to About and reveals a skill group', () => {
        cy.visit('/');
        cy.contains('h1', 'Welcome to my portfolio').should('be.visible');
        cy.contains('p', 'Thanks for visiting! Explore my projects and feel free to connect with me.')
            .should('be.visible');
        cy.get('.hero-subtitle').then(introduction => {
            const view = introduction[0].ownerDocument.defaultView;
            const introStyle = view.getComputedStyle(introduction[0]);
            cy.get('.hero-note').should(note => {
                const noteStyle = view.getComputedStyle(note[0]);
                expect(noteStyle.color).to.equal(introStyle.color);
                expect(noteStyle.fontSize).to.equal(introStyle.fontSize);
                expect(noteStyle.fontFamily).to.equal(introStyle.fontFamily);
            });
        });
        cy.contains('a.nav-link', 'About').click();
        cy.location('pathname').should('equal', '/about');
        cy.contains('h1', 'About Me: Julia Cameron').should('be.visible');

        cy.get('button[aria-controls="skills-languages"]').click();
        cy.get('button[aria-controls="skills-languages"]').should('have.attr', 'aria-expanded', 'true');
        cy.contains('#skills-languages li', 'JavaScript').should('be.visible');
        cy.screenshot('about-skills');
    });

    it('submits the contact form and shows confirmation without sending real requests', () => {
        cy.intercept('POST', '/api/contacts', {
            statusCode: 201,
            body: { message: 'Contact saved.' },
        }).as('saveContact');
        cy.intercept('POST', 'https://api.emailjs.com/api/v1.0/email/send', {
            statusCode: 200,
            body: 'OK',
        }).as('sendEmail');

        cy.visit('/contact');
        cy.get('#name').type('Example Student');
        cy.get('#email').type('student@example.test');
        cy.get('#message').type('This is a test message.');
        cy.contains('button[type="submit"]', 'Submit').click();

        cy.wait('@saveContact').its('request.body').should('deep.equal', {
            name: 'Example Student',
            email: 'student@example.test',
            message: 'This is a test message.',
        });
        cy.wait('@sendEmail');
        cy.contains('[role="status"]', 'Your message was saved and sent by email. Thank you!')
            .should('be.visible');
        cy.screenshot('contact-success');
    });

    it('keeps the navigation and page headings readable on narrow screens', () => {
        cy.intercept('GET', '/api/projects', []).as('projects');
        cy.intercept('GET', '/api/qualifications', []).as('qualifications');
        cy.intercept('GET', '/api/services', []).as('services');

        for (const width of [320, 390]) {
            cy.viewport(width, 844);
            cy.visit('/');
            cy.get('.nav-link').should('have.length', 8).each(link => {
                cy.wrap(link).should('be.visible');
                expect(link[0].getBoundingClientRect().height).to.be.at.least(44);
            });
            cy.get('.hero-title').should(title => {
                const style = title[0].ownerDocument.defaultView.getComputedStyle(title[0]);
                expect(parseFloat(style.lineHeight)).to.be.greaterThan(parseFloat(style.fontSize));
            });
            cy.document().its('documentElement').should(element => {
                expect(element.scrollWidth).to.be.at.most(width);
            });
            if (width === 390) cy.screenshot('mobile-home');

            for (const [label, heading] of [
                ['About', 'About Me: Julia Cameron'],
                ['Contact', 'Get in Touch!'],
                ['Services', 'Services'],
                ['Projects', 'Featured Projects'],
                ['Education', 'Education'],
            ]) {
                cy.contains('a.nav-link', label).click();
                cy.contains('h1', heading).should('be.visible');
                if (label === 'About') {
                    cy.get('.skill-category').each(category => {
                        cy.wrap(category).find('.skill-badge').click();
                        cy.wrap(category).find('.skill-popover').should('be.visible').then(popover => {
                            const bounds = popover[0].getBoundingClientRect();
                            expect(bounds.left).to.be.at.least(0);
                            expect(bounds.right).to.be.at.most(width);
                        });
                        cy.get('.skills-title').click();
                    });
                }
                cy.document().its('documentElement').should(element => {
                    expect(element.scrollWidth).to.be.at.most(width);
                });
            }
        }
    });
});
