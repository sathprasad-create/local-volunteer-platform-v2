class Contact {
    constructor() {
        if (new.target === Contact) {
            throw new Error('Contact is abstract. Use ApplicantContact or ApplicantContactProxy instead.');
        }
    }

    getName() {
        throw new Error('getName() must be written in subclass');
    }

    getEmail() {
        throw new Error('getEmail() must be written in subclass');
    }

    toJSON() {
        const email = this.getEmail();
        return email ? { name: this.getName(), email } : { name: this.getName() };
    }
}

class ApplicantContact extends Contact {
    #name;
    #email;

    constructor(volunteer) {
        super();
        if (!volunteer) {
            throw new Error('ApplicantContact requires a volunteer');
        }
        this.#name = volunteer.name;
        this.#email = volunteer.email;
    }

    getName() {
        return this.#name;
    }

    getEmail() {
        return this.#email;
    }
}

class ApplicantContactProxy extends Contact {
    #real;
    #status;

    constructor(volunteer, status) {
        super();
        this.#real = new ApplicantContact(volunteer);
        this.#status = status;
    }

    getName() {
        return this.#real.getName();
    }

    getEmail() {
        return this.#status === 'approved' ? this.#real.getEmail() : null;
    }
}

module.exports = { Contact, ApplicantContact, ApplicantContactProxy };
