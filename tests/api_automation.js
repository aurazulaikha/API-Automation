const { describe, it } = require("mocha");
const { expect } = require("chai");

const BASE_URL = "https://belajar-bareng.onrender.com";
let token;

describe("API Automation Testing - Belajar Bareng API", function () {
  // 1.a. Sample Request POST (Login)
  it("POST /api/login - Positive Case: Valid Login", async function () {
    const response = await fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "belajarbareng",
        password: "belajarbareng",
      }),
    });

    const data = await response.json();

    // Assert 1: Status Code
    expect(response.status).to.equal(200);

    // Assert 2: Response Body
    expect(data).to.have.property("message", "Login successful");
    expect(data).to.have.property("token").that.is.a("string").and.not.empty;

    // 2. Simpan variabel token agar bisa dipakai di request selanjutnya
    token = data.token;
  });

  // 1.b. Sample Request GET (User)
  it("GET /api/users - Positive Case: Get User List", async function () {
    expect(token).to.be.a("string").and.not.empty;

    const response = await fetch(`${BASE_URL}/api/users`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    // Assert 1: Status Code
    expect(response.status).to.equal(200);

    // Assert 2: Response Body
    expect(data).to.be.an("object");
    expect(data).to.have.property("users").that.is.an("array");
  });

  // 1.c. Sample Request POST (Add User) - Positive Case
  it("POST /api/add-user - Positive Case: Add New User Successfully", async function () {
    expect(token).to.be.a("string").and.not.empty;

    const uniqueUsername = `user_${Date.now()}`;
    const response = await fetch(`${BASE_URL}/api/add-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: uniqueUsername,
        age: 25,
      }),
    });

    const data = await response.json();

    // Assert 1: Status Code
    expect(response.status).to.equal(201);

    // Assert 2: Response Body
    expect(data).to.have.property("username", uniqueUsername);
    expect(data).to.have.property("message").that.includes(uniqueUsername);
  });

  // 1.c. Sample Request POST (Add User) - Negative Case
  it("POST /api/add-user - Negative Case: Failed to Add User (Empty Username / Invalid Payload)", async function () {
    expect(token).to.be.a("string").and.not.empty;

    const response = await fetch(`${BASE_URL}/api/add-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: "",
        age: "",
      }),
    });

    const data = await response.json();

    // Assert 1: Status Code (gagal validasi / bad request)
    expect(response.status).to.be.oneOf([400, 422]);

    // Assert 2: Response Body (memuat pesan error/gagal)
    expect(data).to.be.an("object");
    expect(JSON.stringify(data).toLowerCase()).to.satisfy(
      (bodyStr) =>
        bodyStr.includes("error") ||
        bodyStr.includes("invalid") ||
        bodyStr.includes("required") ||
        bodyStr.includes("fail") ||
        bodyStr.includes("message")
    );
  });
});
