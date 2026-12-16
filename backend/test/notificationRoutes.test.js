const chai = require("chai");
const chaiHttp = require("chai-http");
const sinon = require("sinon");
const jwt = require("jsonwebtoken");

chai.use(chaiHttp);
const { expect } = chai;

process.env.JWT_SECRET = "test-secret";

const app = require("../server");
const User = require("../models/User");
const Notification = require("../models/Notification");

describe("LVPV-13: GET /api/notifications/mine", () => {
  afterEach(() => sinon.restore());

  const requestAs = (role) => {
    sinon.stub(User, "findById").returns({
      select: sinon.stub().resolves({
        _id: "v1",
        role,
      }),
    });

    const token = jwt.sign({ id: "v1" }, "test-secret");

    return chai
      .request(app)
      .get("/api/notifications/mine")
      .set("Authorization", `Bearer ${token}`);
  };

  it("rejects requests without a token", async () => {
    const res = await chai.request(app).get("/api/notifications/mine");

    expect(res).to.have.status(401);
  });

  it("returns only the logged-in volunteer notifications", async () => {
    const notifications = [{ message: "Your application was approved." }];

    const sort = sinon.stub().resolves(notifications);
    const find = sinon.stub(Notification, "find").returns({ sort });

    const res = await requestAs("volunteer");

    expect(res).to.have.status(200);
    expect(res.body).to.deep.equal(notifications);
    expect(
      find.calledOnceWithExactly({
        volunteer: "v1",
      }),
    ).to.equal(true);
  });

  it("rejects organiser access", async () => {
    const res = await requestAs("organiser");

    expect(res).to.have.status(403);
  });

  it("returns 500 when notification retrieval fails", async () => {
    sinon.stub(Notification, "find").returns({
      sort: sinon.stub().rejects(new Error("Database error")),
    });

    const res = await requestAs("volunteer");

    expect(res).to.have.status(500);
  });
});
