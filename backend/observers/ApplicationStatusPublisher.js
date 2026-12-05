class ApplicationStatusPublisher {
  constructor() {
    this.observers = [];
  }

  // Register an observer
  subscribe(observer) {
    this.observers.push(observer);
  }

  // Remove an observer
  unsubscribe(observer) {
    this.observers = this.observers.filter(
      item => item !== observer
    );
  }

  // Notify all observers
  async notify(application, status) {
    for (const observer of this.observers) {
      await observer.update(application, status);
    }
  }
}

module.exports = ApplicationStatusPublisher;