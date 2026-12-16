const { expect } = require("chai");
const sinon = require("sinon");
const assert = require("node:assert/strict");

const Notification = require("../models/Notification");
const NotificationObserver = require("../observers/NotificationObserver");

describe("LVPV-12: NotificationObserver", () => {
  let observer;
  let createStub;
  const application = {
    _id: "application123",
    volunteer: "volunteer123",
  };

  beforeEach(() => {
    observer = new NotificationObserver();
    createStub = sinon.stub(Notification, "create").resolves({});
  });

  afterEach(() => {
    sinon.restore();
  });

  it("creates a notification when approved", async () => {
    await observer.update(application, "approved");

    expect(createStub.calledOnce).to.equal(true);

    const data = createStub.firstCall.args[0];

    expect(data.volunteer).to.equal("volunteer123");
    expect(data.application).to.equal("application123");
    expect(data.message).to.include("approved");
    expect(data.isRead).to.equal(false);
  });

  it("creates a notification when rejected", async () => {
    await observer.update(application, "rejected");

    expect(createStub.calledOnce).to.equal(true);
    expect(createStub.firstCall.args[0].message).to.include("rejected");
  });

  it("ignores unsupported statuses", async () => {
    await observer.update(application, "pending");

    expect(createStub.called).to.equal(false);
  });

  it("reports notification database failures", async () => {
    createStub.rejects(new Error("Database unavailable"));

    await assert.rejects(
      observer.update(application, "approved"),
      /Database unavailable/,
    );
  });
  it("the base observer cannot update on its own", async () => {
    const ApplicationObserver = require("../observers/ApplicationObserver");
    let error;
    try {
      await new ApplicationObserver().update({}, "approved");
    } catch (e) {
      error = e;
    }
    expect(error).to.be.an("error");
  });
});
