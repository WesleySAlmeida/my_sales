import AppError from "@shared/errors/AppError";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import ShowProductService from "./ShowProductService";

let showProduct: ShowProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("ShowProductService", () => {
  beforeEach(() => {
    fakeProductsRepository = new FakeProductsRepository();

    showProduct = new ShowProductService(
      fakeProductsRepository
    );
  });

  it("should show an existing product", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    const foundProduct = await showProduct.execute({
      id: product.id,
    });

    expect(foundProduct).toHaveProperty("id");

    expect(foundProduct.id).toBe(product.id);

    expect(foundProduct.name).toBe("Bolacha");

    expect(foundProduct.price).toBe(7);

    expect(foundProduct.quantity).toBe(20);
  });

  it("should not show a non-existing product", async () => {
    await expect(
      showProduct.execute({
        id: "999",
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should return 404 when product does not exist", async () => {
    await expect(
      showProduct.execute({
        id: "999",
      })
    ).rejects.toMatchObject({
      message: "Product not found",
      statusCode: 404,
    });
  });
});
