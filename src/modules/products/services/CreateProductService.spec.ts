import AppError from "@shared/errors/AppError";
import RedisCache from "@shared/cache/RedisCache";

import FakeProductsRepository from "../domains/repositories/fakes/FakeProductsRepository";

import CreateProductService from "./CreateProductService";

// Simular Redis
jest.mock("@shared/cache/RedisCache");

let createProduct: CreateProductService;
let fakeProductsRepository: FakeProductsRepository;

describe("CreateProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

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

  it("should not create a product with the same name", async () => {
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
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should save the product in repository", async () => {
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

    const redisInstance =
      (RedisCache as jest.MockedClass<typeof RedisCache>)
        .mock.instances[0];

    expect(redisInstance.invalidate).toHaveBeenCalledWith(
      "api-mysales-PRODUCT-LIST"
    );
  });
});
