import AppError from "@shared/errors/AppError";

import FakeOrdersRepository from "../domains/repositories/fakes/FakeOrdersRepository";

import CreateOrderService from "./CreateOrderService";

let createOrder: CreateOrderService;
let fakeOrdersRepository: FakeOrdersRepository;

describe("CreateOrderService", () => {
  beforeEach(() => {
    fakeOrdersRepository = new FakeOrdersRepository();

    createOrder = new CreateOrderService(
      fakeOrdersRepository
    );
  });

  it("should create a new order", async () => {
    const order = await createOrder.execute({
      customer_id: 1,
      product_id: 2,
      quantity: 5,
    });

    expect(order).toHaveProperty("id");

    expect(order.order_products[0].quantity).toBe(5);
  });

  it("should not create an order with zero quantity", async () => {
    await expect(
      createOrder.execute({
        customer_id: 1,
        product_id: 2,
        quantity: 0,
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should not create an order with negative quantity", async () => {
    await expect(
      createOrder.execute({
        customer_id: 1,
        product_id: 2,
        quantity: -5,
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should propagate repository errors", async () => {
    jest
      .spyOn(fakeOrdersRepository, "createSingle")
      .mockRejectedValueOnce(
        new Error("Repository error")
      );

    await expect(
      createOrder.execute({
        customer_id: 1,
        product_id: 2,
        quantity: 5,
      })
    ).rejects.toThrow("Repository error");
  });
});
