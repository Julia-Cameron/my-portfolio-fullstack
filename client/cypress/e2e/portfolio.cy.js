describe('Portfolio public experience', () => {
    it('navigates from the home page to About and reveals a skill group', () => {
        cy.visit('/');
        cy.contains('h1', 'Welcome to my portfolio').should('be.visible');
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
});
