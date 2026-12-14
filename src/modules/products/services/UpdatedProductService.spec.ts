import AppError from "@shared/errors/AppError";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import UpdatedProductService from "./UpdatedProductService";

import {
  mockInvalidate,
} from "@shared/cache/__mocks__/RedisCache";

jest.mock("@shared/cache/RedisCache", () =>
  require("@shared/cache/__mocks__/RedisCache")
);

let updateProduct: UpdatedProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("UpdatedProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockInvalidate.mockResolvedValue(undefined);

    fakeProductsRepository = new FakeProductsRepository();

    updateProduct = new UpdatedProductService(
      fakeProductsRepository
    );
  });

  it("should update an existing product", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    const updatedProduct = await updateProduct.execute({
      id: product.id,
      name: "Biscoito",
      price: 10,
      quantity: 15,
    });

    expect(updatedProduct.name).toBe("Biscoito");
    expect(updatedProduct.price).toBe(10);
    expect(updatedProduct.quantity).toBe(15);

    const savedProduct =
      await fakeProductsRepository.findById(product.id);

    expect(savedProduct?.name).toBe("Biscoito");
    expect(savedProduct?.price).toBe(10);
    expect(savedProduct?.quantity).toBe(15);
  });

  it("should not update a non-existing product", async () => {
    await expect(
      updateProduct.execute({
        id: "999",
        name: "Biscoito",
        price: 10,
        quantity: 15,
      })
    ).rejects.toMatchObject({
      message: "Product not found",
      statusCode: 404,
    });

    expect(mockInvalidate).not.toHaveBeenCalled();
  });

  it("should return AppError when product does not exist", async () => {
    await expect(
      updateProduct.execute({
        id: "999",
        name: "Biscoito",
        price: 10,
        quantity: 15,
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should not update product with another product name", async () => {
    const product1 = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product1);

    const product2 = fakeProductsRepository.create({
      name: "Biscoito",
      price: 5,
      quantity: 10,
    });

    await fakeProductsRepository.save(product2);

    await expect(
      updateProduct.execute({
        id: product1.id,
        name: "Biscoito",
        price: 10,
        quantity: 15,
      })
    ).rejects.toMatchObject({
      message: "There is already one product with this name",
      statusCode: 409,
    });

    expect(mockInvalidate).not.toHaveBeenCalled();
  });

  it("should update product keeping the same name", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    const updatedProduct = await updateProduct.execute({
      id: product.id,
      name: "Bolacha",
      price: 12,
      quantity: 30,
    });

    expect(updatedProduct.name).toBe("Bolacha");
    expect(updatedProduct.price).toBe(12);
    expect(updatedProduct.quantity).toBe(30);
  });

  it("should invalidate cache after updating product", async () => {
    const product = fakeProductsRepository.create({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await fakeProductsRepository.save(product);

    const updatedProduct = await updateProduct.execute({
      id: product.id,
      name: "Bolacha Atualizada",
      price: 9,
      quantity: 25,
    });

    expect(updatedProduct.name).toBe("Bolacha Atualizada");

    expect(mockInvalidate).toHaveBeenCalledTimes(1);

    expect(mockInvalidate).toHaveBeenCalledWith(
      "api-mysales-PRODUCT-LIST"
    );
  });
});
