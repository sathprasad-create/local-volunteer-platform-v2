class ApplicationObserver {
  // Each observer must write its own update()
  async update(application, status) {
    throw new Error("update() must be written in a subclass");
  }
}

module.exports = ApplicationObserver;
