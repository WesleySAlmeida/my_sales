import AppError from "@shared/errors/AppError";

import FakeOrdersRepository from "../domains/repositories/fakes/FakeOrdersRepository";

import ShowOrderService from "./ShowOrderService";

let showOrder: ShowOrderService;
let fakeOrdersRepository: FakeOrdersRepository;

describe("ShowOrderService", () => {
  beforeEach(() => {
    fakeOrdersRepository = new FakeOrdersRepository();

    showOrder = new ShowOrderService(
      fakeOrdersRepository
    );
  });

  it("should show an existing order", async () => {
    // Criar um pedido no repositório fake
    const order = await fakeOrdersRepository.createSingle({
      customer_id: 1,
      product_id: 2,
      quantity: 5,
    });

    // Buscar o pedido criado
    const foundOrder = await showOrder.execute(order.id);

    // Verificar os resultados
    expect(foundOrder).toHaveProperty("id");

    expect(foundOrder.id).toBe(order.id);

    expect(foundOrder.order_products[0].quantity).toBe(5);
  });

  it("should not show a non-existing order", async () => {
    await expect(
      showOrder.execute(999)
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should return 404 when order does not exist", async () => {
    await expect(
      showOrder.execute(999)
    ).rejects.toMatchObject({
      message: "Order not found",
      statusCode: 404,
    });
  });
});
