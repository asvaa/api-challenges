import { test, expect } from "@playwright/test";

test.describe("API challenge", () => {
  let URL = "https://apichallenges.herokuapp.com/";
  let token;

  test.beforeAll(async ({ request }) => {
    let response = await request.post(`${URL}challenger`);
    let headers = await response.headers();
    token = headers["x-challenger"];
    console.log("Это токен" + token);
    expect(headers).toEqual(
      expect.objectContaining({ "x-challenger": expect.any(String) })
    );
  });

  test("@challenges Получить список заданий GET /challenges", async ({
    request,
  }) => {
    let response = await request.get(`${URL}challenges`, {
      headers: {
        "x-challenger": token,
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    expect(response.status()).toBe(200);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
    console.log(token);
    expect(body.challenges.length).toBe(59);
  });

  test("@challenges @todos Получить список todos GET /todos", async ({
    request,
  }) => {
    let response = await request.get(`${URL}todos`, {
      headers: {
        "x-challenger": token,
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    expect(response.status()).toBe(200);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
    expect(Array.isArray(body.todos)).toBe(true);
    expect(body.todos.length).toBeGreaterThan(0);
  });

  test("@challenges @todos Создать todo POST /todos", async ({ request }) => {
    let response = await request.post(`${URL}todos`, {
      headers: {
        "x-challenger": token,
        "Content-Type": "application/json",
      },
      data: {
        title: "Buy milk",
        doneStatus: false,
        description: "2% fat",
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    expect(response.status()).toBe(201);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
    expect(body.title).toBe("Buy milk");
    expect(body.doneStatus).toBe(false);
    expect(body.id).toBeTruthy();
  });

  test("@challenges @todos Удалить todo DELETE /todos/:id", async ({
    request,
  }) => {
    let createResponse = await request.post(`${URL}todos`, {
      headers: {
        "x-challenger": token,
        "Content-Type": "application/json",
      },
      data: {
        title: "Delete me",
        doneStatus: false,
        description: "",
      },
    });
    let createdBody = await createResponse.json();

    let response = await request.delete(`${URL}todos/${createdBody.id}`, {
      headers: {
        "x-challenger": token,
      },
    });
    let headers = await response.headers();
    expect(response.status()).toBe(200);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));

    // после удаления todo не существует
    let getResponse = await request.get(`${URL}todos/${createdBody.id}`, {
      headers: {
        "x-challenger": token,
      },
    });
    expect(getResponse.status()).toBe(404);
  });

  test("@challenges @negative Отредактировать несуществующую todo PUT /todos/:id", async ({
    request,
  }) => {
    let response = await request.put(`${URL}todos/122222`, {
      headers: {
        "x-challenger": token,
        "Content-Type": "application/json",
      },
      data: {
        title: "test",
        doneStatus: true,
        description: "реклама",
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    console.log(token);
    expect(response.status()).toBe(400);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
  });

  test("@challenges @negative Невалидный doneStatus POST /todos", async ({
    request,
  }) => {
    let response = await request.post(`${URL}todos`, {
      headers: {
        "x-challenger": token,
        "Content-Type": "application/json",
      },
      data: {
        title: "Bad todo",
        doneStatus: "not-a-boolean",
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    expect(response.status()).toBe(400);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
    expect(body.errorMessages).toBeTruthy();
  });

  test("@challenges @negative Получить несуществующую todo GET /todos/:id", async ({
    request,
  }) => {
    let response = await request.get(`${URL}todos/999999`, {
      headers: {
        "x-challenger": token,
      },
    });
    let body = await response.json();
    let headers = await response.headers();
    expect(response.status()).toBe(404);
    expect(headers).toEqual(expect.objectContaining({ "x-challenger": token }));
    expect(body.errorMessages.length).toBeGreaterThan(0);
    // api tests for apichallenges.herokuapp.com
  });
});
