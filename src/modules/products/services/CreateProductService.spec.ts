import AppError from "@shared/errors/AppError";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import CreateProductService from "./CreateProductService";

import {
  mockInvalidate,
} from "@shared/cache/__mocks__/RedisCache";

jest.mock("@shared/cache/RedisCache", () =>
  require("@shared/cache/__mocks__/RedisCache")
);

let createProduct: CreateProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("CreateProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockInvalidate.mockResolvedValue(undefined);

    fakeProductsRepository = new FakeProductsRepository();

    createProduct = new CreateProductService(
      fakeProductsRepository
    );
  });

  it("should create a new product", async () => {
    const product = await createProduct.execute({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    expect(product).toHaveProperty("id");

    expect(product.name).toBe("Bolacha");
    expect(product.price).toBe(7);
    expect(product.quantity).toBe(20);
  });

  it("should not create a product with duplicate name", async () => {
    await createProduct.execute({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    await expect(
      createProduct.execute({
        name: "Bolacha",
        price: 10,
        quantity: 15,
      })
    ).rejects.toMatchObject({
      message: "There is already one product with this name",
      statusCode: 409,
    });
  });

  it("should save product in repository", async () => {
    const product = await createProduct.execute({
      name: "Biscoito",
      price: 5,
      quantity: 10,
    });

    const savedProduct =
      await fakeProductsRepository.findByName("Biscoito");

    expect(savedProduct).not.toBeNull();

    expect(savedProduct?.id).toBe(product.id);
  });

  it("should invalidate cache after creating product", async () => {
    await createProduct.execute({
      name: "Bolacha",
      price: 7,
      quantity: 20,
    });

    expect(mockInvalidate).toHaveBeenCalledTimes(1);

    expect(mockInvalidate).toHaveBeenCalledWith(
      "api-mysales-PRODUCT-LIST"
    );
  });
});
